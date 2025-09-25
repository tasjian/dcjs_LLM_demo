class LLMService {
  constructor() {
    this.ollamaUrl = 'http://localhost:11434';
    this.model = 'llama3:8b'; // Using Llama 3 8B model
  }

  async convertSelectionToNaturalLanguage(selectionData) {
    try {
      const prompt = this.createPrompt(selectionData);
      
      const response = await fetch(`${this.ollamaUrl}/api/generate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: this.model,
          prompt: prompt,
          stream: false,
          options: {
            temperature: 0.3,
            top_p: 0.8,
            num_predict: 100
          }
        })
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data.response?.trim() || this.getFallbackDescription(selectionData);
    } catch (error) {
      console.error('LLM Service Error:', error);
      return this.getFallbackDescription(selectionData);
    }
  }

  async parseTextToChartAction(userQuery) {
    try {
      const prompt = this.createActionPrompt(userQuery);
      
      const response = await fetch(`${this.ollamaUrl}/api/generate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: this.model,
          prompt: prompt,
          stream: false,
          options: {
            temperature: 0.1,
            top_p: 0.7,
            num_predict: 150
          }
        })
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return this.parseActionResponse(data.response?.trim() || '', userQuery);
    } catch (error) {
      console.error('LLM Action Parse Error:', error);
      return this.getFallbackAction(userQuery);
    }
  }

  createPrompt(selectionData) {
    const { chartType, dimension, filter, range, count } = selectionData;
    
    return `Convert this data selection into a natural language description. Be concise and specific:

Chart Type: ${chartType}
Dimension: ${dimension}
${range ? `Range: ${range.min} to ${range.max}` : ''}
${filter ? `Filter: ${filter}` : ''}
${count ? `Data Points: ${count}` : ''}

Write a single sentence describing what was selected. Examples:
- "Temperature range of 16°C to 30°C"
- "Power consumption between 500W and 1200W"
- "Occupancy levels from 10 to 40 people"
- "Floor 3 data selected"
- "Good air quality readings"

Description:`;
  }

  createActionPrompt(userQuery) {
    return `Parse this user query into a chart action. Available charts and their ranges:

Available Charts:
- temperature: Bar chart, range 15-30°C
- powerConsumption: Bar chart, range 0-2000W  
- occupancy: Bar chart, range 0-60 people
- floor: Row chart, values: Floor 1, Floor 2, Floor 3, Floor 4, Floor 5
- airQuality: Pie chart, values: Good, Moderate, Poor
- date: Timeline chart, date range

User Query: "${userQuery}"

Extract the chart type and filter/range from the query. Respond in this exact JSON format:
{
  "chartType": "temperature|powerConsumption|occupancy|floor|airQuality|date",
  "action": "filter",
  "range": {"min": number, "max": number} OR null,
  "values": ["value1", "value2"] OR null,
  "dateRange": {"start": "YYYY-MM-DD", "end": "YYYY-MM-DD"} OR null
}

Examples:
- "temperature between 16-30" → {"chartType": "temperature", "action": "filter", "range": {"min": 16, "max": 30}, "values": null, "dateRange": null}
- "show floor 3" → {"chartType": "floor", "action": "filter", "range": null, "values": ["Floor 3"], "dateRange": null}
- "power consumption above 1000" → {"chartType": "powerConsumption", "action": "filter", "range": {"min": 1000, "max": 2000}, "values": null, "dateRange": null}

JSON Response:`;
  }

  getFallbackDescription(selectionData) {
    const { chartType, dimension, range, filter } = selectionData;
    
    if (range) {
      const unit = this.getUnit(dimension);
      return `${dimension} range of ${range.min}${unit} to ${range.max}${unit}`;
    }
    
    if (filter) {
      return `${dimension}: ${filter}`;
    }
    
    return `${chartType} selection made on ${dimension}`;
  }

  getUnit(dimension) {
    const units = {
      'temperature': '°C',
      'powerConsumption': 'W',
      'occupancy': ' people',
      'humidity': '%',
      'co2Level': ' ppm'
    };
    
    return units[dimension] || '';
  }

  parseActionResponse(response, originalQuery) {
    try {
      // Try to extract JSON from response
      const jsonMatch = response.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const actionData = JSON.parse(jsonMatch[0]);
        return {
          success: true,
          action: actionData
        };
      }
      
      // If no JSON found, fall back to pattern matching
      return this.getFallbackAction(originalQuery);
    } catch (error) {
      console.error('Error parsing action response:', error);
      return this.getFallbackAction(originalQuery);
    }
  }

  getFallbackAction(userQuery) {
    const query = userQuery.toLowerCase();
    
    // Temperature patterns
    if (query.includes('temperature')) {
      const tempMatch = query.match(/(\d+)\s*-\s*(\d+)|(\d+)\s*to\s*(\d+)|above\s*(\d+)|below\s*(\d+)|(\d+)/g);
      if (tempMatch) {
        const numbers = tempMatch[0].match(/\d+/g);
        if (numbers && numbers.length >= 2) {
          return {
            success: true,
            action: {
              chartType: 'temperature',
              action: 'filter',
              range: { min: parseInt(numbers[0]), max: parseInt(numbers[1]) },
              values: null,
              dateRange: null
            }
          };
        } else if (numbers && numbers.length === 1) {
          const num = parseInt(numbers[0]);
          if (query.includes('above')) {
            return {
              success: true,
              action: {
                chartType: 'temperature',
                action: 'filter',
                range: { min: num, max: 30 },
                values: null,
                dateRange: null
              }
            };
          } else if (query.includes('below')) {
            return {
              success: true,
              action: {
                chartType: 'temperature',
                action: 'filter',
                range: { min: 15, max: num },
                values: null,
                dateRange: null
              }
            };
          }
        }
      }
    }

    // Power patterns
    if (query.includes('power')) {
      const powerMatch = query.match(/(\d+)\s*-\s*(\d+)|(\d+)\s*to\s*(\d+)|above\s*(\d+)|below\s*(\d+)|(\d+)/g);
      if (powerMatch) {
        const numbers = powerMatch[0].match(/\d+/g);
        if (numbers && numbers.length >= 2) {
          return {
            success: true,
            action: {
              chartType: 'powerConsumption',
              action: 'filter',
              range: { min: parseInt(numbers[0]), max: parseInt(numbers[1]) },
              values: null,
              dateRange: null
            }
          };
        } else if (numbers && numbers.length === 1) {
          const num = parseInt(numbers[0]);
          if (query.includes('above')) {
            return {
              success: true,
              action: {
                chartType: 'powerConsumption',
                action: 'filter',
                range: { min: num, max: 2000 },
                values: null,
                dateRange: null
              }
            };
          }
        }
      }
    }

    // Floor patterns
    if (query.includes('floor')) {
      const floorMatch = query.match(/floor\s*(\d+)/i);
      if (floorMatch) {
        return {
          success: true,
          action: {
            chartType: 'floor',
            action: 'filter',
            range: null,
            values: [`Floor ${floorMatch[1]}`],
            dateRange: null
          }
        };
      }
    }

    // Occupancy patterns
    if (query.includes('occupancy') || query.includes('people')) {
      const occMatch = query.match(/(\d+)\s*-\s*(\d+)|(\d+)\s*to\s*(\d+)|above\s*(\d+)|below\s*(\d+)|(\d+)/g);
      if (occMatch) {
        const numbers = occMatch[0].match(/\d+/g);
        if (numbers && numbers.length >= 2) {
          return {
            success: true,
            action: {
              chartType: 'occupancy',
              action: 'filter',
              range: { min: parseInt(numbers[0]), max: parseInt(numbers[1]) },
              values: null,
              dateRange: null
            }
          };
        }
      }
    }

    // Air quality patterns
    if (query.includes('air') || query.includes('quality')) {
      if (query.includes('good')) {
        return {
          success: true,
          action: {
            chartType: 'airQuality',
            action: 'filter',
            range: null,
            values: ['Good'],
            dateRange: null
          }
        };
      } else if (query.includes('moderate')) {
        return {
          success: true,
          action: {
            chartType: 'airQuality',
            action: 'filter',
            range: null,
            values: ['Moderate'],
            dateRange: null
          }
        };
      } else if (query.includes('poor')) {
        return {
          success: true,
          action: {
            chartType: 'airQuality',
            action: 'filter',
            range: null,
            values: ['Poor'],
            dateRange: null
          }
        };
      }
    }

    return {
      success: false,
      error: "Could not understand the query. Try examples like: 'temperature between 20-25', 'show floor 3', 'power above 1000'"
    };
  }

  async checkOllamaConnection() {
    try {
      const response = await fetch(`${this.ollamaUrl}/api/tags`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      return data.models && data.models.length > 0;
    } catch (error) {
      console.error('Cannot connect to Ollama:', error);
      return false;
    }
  }

  async ensureModel() {
    try {
      const response = await fetch(`${this.ollamaUrl}/api/tags`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      const hasModel = data.models && data.models.some(model => 
        model.name.includes(this.model)
      );
      
      if (!hasModel) {
        console.log(`Model ${this.model} not found. Please run: ollama pull ${this.model}`);
        return false;
      }
      
      return true;
    } catch (error) {
      console.error('Error ensuring model:', error);
      return false;
    }
  }
}

const llmService = new LLMService();
export default llmService;