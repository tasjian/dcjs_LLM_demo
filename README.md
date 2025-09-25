# Building IoT Dashboard

A React-based dashboard demonstrating the dc.js framework with synthetic industrial IoT data for building management applications (HVAC, electrical, occupancy, air quality, etc.). Features AI-powered natural language interactions using local Llama models.

## ✨ Features

- **Interactive dc.js Charts**: Temperature, power consumption, occupancy, floor distribution, air quality, and timeline visualizations
- **Cross-filtering**: All charts are interconnected - selections in one chart filter others
- **AI-Powered Descriptions**: Chart selections are converted to natural language using local LLM
- **Text-to-Chart Control**: Use natural language to filter charts (e.g., "temperature 20-25", "show floor 3")
- **Real-time Building Data**: Synthetic IoT sensor data simulating a 5-floor building
- **Responsive Design**: Works on desktop, tablet, and mobile devices
- **Reset Functionality**: Clear all filters with one click

## 🚀 Quick Start

### One-Command Setup

```bash
# Clone and navigate to project (if not already done)
cd building-iot-dashboard

# Install dependencies and start all services
./start.sh
```

Or using npm:

```bash
npm run setup
```

This will:
1. ✅ Check Node.js and npm installation
2. ✅ Install/check Ollama (local LLM server)
3. ✅ Install all npm dependencies
4. ✅ Start Ollama server on port 11434
5. ✅ Download required Llama models (if needed)
6. ✅ Start React development server on port 3002
7. ✅ Open your browser to the dashboard

### Manual Setup (Alternative)

If you prefer to set up manually:

```bash
# 1. Install dependencies
npm install

# 2. Install Ollama (macOS)
brew install ollama

# 3. Start Ollama server
ollama serve &

# 4. Pull Llama model
ollama pull llama3:8b

# 5. Start React app
PORT=3002 npm start
```

## 🛑 Stop Services

```bash
# Stop all services
./stop.sh

# Or using npm
npm run stop
```

## 📊 How to Use

### 1. **Interactive Charts**
- Click and drag on bar charts to select ranges
- Click on pie/row chart segments to filter categories
- All charts update in real-time based on your selections

### 2. **Natural Language Queries**
Type queries in the text field at the bottom of the right panel:
- `"temperature between 20-25"` - Filters temperature range
- `"show floor 3"` - Selects Floor 3 data
- `"power above 1000"` - Filters power consumption above 1000W
- `"occupancy 10-30"` - Sets occupancy range
- `"good air quality"` - Filters to good air quality readings

### 3. **Reset All Filters**
- Click the red "Reset All Filters" button at the top-right

### 4. **Selection History**
- View all your chart interactions in natural language
- See AI-generated descriptions of your data selections
- Track successful and failed text queries

## 🔧 Technology Stack

- **Frontend**: React 18, dc.js, d3.js, crossfilter2
- **AI/LLM**: Ollama with Llama 3 models
- **Data**: Synthetic building IoT sensor data
- **Styling**: Responsive CSS with mobile-first design

## 📁 Project Structure

```
building-iot-dashboard/
├── public/                 # Static assets
├── src/
│   ├── components/        # React components
│   │   ├── BuildingDashboard.js    # Main dashboard
│   │   ├── SelectionHistory.js     # LLM interaction panel
│   │   └── *.css                   # Component styles
│   ├── data/             # Data generation
│   │   └── iotDataGenerator.js     # Synthetic IoT data
│   ├── services/         # External services
│   │   └── llmService.js          # Ollama/LLM integration
│   └── App.js            # Main app component
├── start.sh              # Complete setup and start script
├── stop.sh               # Stop all services script
└── README.md             # This file
```

## 🤖 LLM Requirements

The dashboard uses Ollama for local AI processing:

- **Recommended Model**: `llama3:8b` (4.7GB)
- **Alternative Models**: `llama3.2:latest`, `llama3.2:1b`
- **Fallback**: Pattern matching when LLM is offline

Models are automatically downloaded by the start script.

## 🌐 API Endpoints

- **React Dashboard**: http://localhost:3002
- **Ollama API**: http://localhost:11434

## 🐛 Troubleshooting

### Port Already in Use
The start script automatically finds available ports. If you need to specify:
```bash
PORT=3003 npm start  # For React
ollama serve --port 11435  # For Ollama
```

### LLM Not Connecting
1. Ensure Ollama is running: `ollama serve`
2. Check model availability: `ollama list`
3. Test API: `curl http://localhost:11434/api/tags`

### Dependencies Issues
```bash
# Clear npm cache and reinstall
rm -rf node_modules package-lock.json
npm install
```

## 📝 Example Queries

Try these natural language queries:

**Temperature Control:**
- "temperature between 18-26"
- "show hot areas above 24"
- "temperature below 20"

**Building Zones:**
- "show floor 1"
- "floors 2 and 3"
- "ground floor data"

**Power Management:**
- "high power usage above 1200"
- "power consumption 500-1000"
- "energy efficient zones"

**Occupancy:**
- "crowded areas above 30 people"
- "occupancy between 10-25"
- "empty zones below 5"

**Air Quality:**
- "good air quality only"
- "poor air quality areas"
- "moderate air quality zones"

## 🔄 Development

### Available Scripts

```bash
npm run setup    # Complete setup and start
npm run dev      # Same as setup
npm start        # Start React app only
npm run build    # Build for production
npm run test     # Run tests
npm run stop     # Stop all services
```

### Adding New Charts
1. Generate data in `src/data/iotDataGenerator.js`
2. Create chart in `src/components/BuildingDashboard.js`
3. Add event handlers for selections
4. Update LLM service patterns in `src/services/llmService.js`

## 📄 License

This project is for demonstration purposes. Feel free to use and modify as needed.

## 🤝 Contributing

This is a proof-of-concept project. Suggestions and improvements welcome!

---

**Built with ❤️ using React, dc.js, and Llama 3**
