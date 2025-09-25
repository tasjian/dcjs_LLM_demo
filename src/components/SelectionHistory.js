import React, { useState, useEffect, useRef } from 'react';
import llmService from '../services/llmService';
import './SelectionHistory.css';

const SelectionHistory = ({ selections, onApplyFilter }) => {
  const [descriptions, setDescriptions] = useState([]);
  const [isLlmConnected, setIsLlmConnected] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [userQuery, setUserQuery] = useState('');
  const [isProcessingQuery, setIsProcessingQuery] = useState(false);
  const scrollContainerRef = useRef(null);

  useEffect(() => {
    checkLlmConnection();
  }, []);

  useEffect(() => {
    if (selections.length > 0) {
      const latestSelection = selections[selections.length - 1];
      processSelection(latestSelection);
    }
  }, [selections]);

  useEffect(() => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = scrollContainerRef.current.scrollHeight;
    }
  }, [descriptions]);

  const checkLlmConnection = async () => {
    const connected = await llmService.checkOllamaConnection();
    setIsLlmConnected(connected);
    
    if (connected) {
      await llmService.ensureModel();
    }
  };

  const processSelection = async (selection) => {
    setIsLoading(true);
    
    try {
      const description = await llmService.convertSelectionToNaturalLanguage(selection);
      
      const newDescription = {
        id: Date.now(),
        timestamp: new Date().toLocaleTimeString(),
        text: description,
        chartType: selection.chartType
      };

      setDescriptions(prev => [...prev, newDescription]);
    } catch (error) {
      console.error('Error processing selection:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const clearHistory = () => {
    setDescriptions([]);
  };

  const processUserQuery = async () => {
    if (!userQuery.trim() || !onApplyFilter) return;

    setIsProcessingQuery(true);
    
    try {
      // Parse the query using LLM service
      const actionResult = await llmService.parseTextToChartAction(userQuery);
      
      if (actionResult.success) {
        // Apply the filter to the chart
        const filterApplied = await onApplyFilter(actionResult.action);
        
        if (filterApplied) {
          // Add success message to descriptions
          const successDescription = {
            id: Date.now(),
            timestamp: new Date().toLocaleTimeString(),
            text: `Applied filter: ${userQuery}`,
            chartType: 'query',
            isQuery: true,
            success: true
          };
          setDescriptions(prev => [...prev, successDescription]);
          setUserQuery(''); // Clear the input
        } else {
          throw new Error('Failed to apply filter to chart');
        }
      } else {
        throw new Error(actionResult.error || 'Failed to parse query');
      }
    } catch (error) {
      // Add error message to descriptions
      const errorDescription = {
        id: Date.now(),
        timestamp: new Date().toLocaleTimeString(),
        text: error.message || 'Failed to process query',
        chartType: 'query',
        isQuery: true,
        success: false
      };
      setDescriptions(prev => [...prev, errorDescription]);
    } finally {
      setIsProcessingQuery(false);
    }
  };

  const handleQuerySubmit = (e) => {
    e.preventDefault();
    processUserQuery();
  };

  const handleQueryKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      processUserQuery();
    }
  };

  const getChartIcon = (chartType, isQuery = false, success = true) => {
    if (isQuery) {
      return success ? '✅' : '❌';
    }
    
    const icons = {
      'temperature': '🌡️',
      'power': '⚡',
      'powerConsumption': '⚡',
      'occupancy': '👥',
      'floor': '🏢',
      'airQuality': '💨',
      'timeline': '📈',
      'date': '📅'
    };
    return icons[chartType] || '📊';
  };

  return (
    <div className="selection-history">
      <div className="selection-header">
        <h3>Selection Insights</h3>
        <div className="header-controls">
          <div className={`llm-status ${isLlmConnected ? 'connected' : 'disconnected'}`}>
            {isLlmConnected ? '🟢 LLM Connected' : '🔴 LLM Offline'}
          </div>
          {descriptions.length > 0 && (
            <button onClick={clearHistory} className="clear-button">
              Clear
            </button>
          )}
        </div>
      </div>

      <div className="descriptions-container" ref={scrollContainerRef}>
        {descriptions.length === 0 && !isLoading && (
          <div className="empty-state">
            <p>Make selections on the charts to see natural language descriptions</p>
            {!isLlmConnected && (
              <div className="llm-setup">
                <p>To enable AI-powered descriptions:</p>
                <ol>
                  <li>Install Ollama: <code>brew install ollama</code></li>
                  <li>Start Ollama: <code>ollama serve</code></li>
                  <li>Pull a model: <code>ollama pull llama2</code></li>
                </ol>
              </div>
            )}
          </div>
        )}

        {descriptions.map((desc) => (
          <div key={desc.id} className={`description-item ${desc.isQuery ? 'query-item' : ''} ${desc.isQuery && !desc.success ? 'error-item' : ''}`}>
            <div className="description-header">
              <span className="chart-icon">{getChartIcon(desc.chartType, desc.isQuery, desc.success)}</span>
              <span className="timestamp">{desc.timestamp}</span>
            </div>
            <div className="description-text">{desc.text}</div>
          </div>
        ))}

        {isLoading && (
          <div className="description-item loading">
            <div className="description-header">
              <span className="chart-icon">🤖</span>
              <span className="timestamp">Processing...</span>
            </div>
            <div className="description-text loading-text">
              <div className="loading-dots">
                <span></span>
                <span></span>
                <span></span>
              </div>
              Generating natural language description...
            </div>
          </div>
        )}

        {isProcessingQuery && (
          <div className="description-item loading">
            <div className="description-header">
              <span className="chart-icon">🤖</span>
              <span className="timestamp">Processing Query...</span>
            </div>
            <div className="description-text loading-text">
              <div className="loading-dots">
                <span></span>
                <span></span>
                <span></span>
              </div>
              Parsing text and applying filter...
            </div>
          </div>
        )}
      </div>

      <div className="query-input-section">
        <form onSubmit={handleQuerySubmit} className="query-form">
          <div className="query-input-container">
            <input
              type="text"
              value={userQuery}
              onChange={(e) => setUserQuery(e.target.value)}
              onKeyPress={handleQueryKeyPress}
              placeholder="Try: 'temperature 20-25', 'show floor 3', 'power above 1000'"
              className="query-input"
              disabled={isProcessingQuery || !isLlmConnected}
            />
            <button 
              type="submit" 
              className="query-submit"
              disabled={!userQuery.trim() || isProcessingQuery || !isLlmConnected}
            >
              {isProcessingQuery ? '⏳' : '🔍'}
            </button>
          </div>
          {!isLlmConnected && (
            <div className="query-status">
              LLM offline - using pattern matching
            </div>
          )}
        </form>
      </div>
    </div>
  );
};

export default SelectionHistory;