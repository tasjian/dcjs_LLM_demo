import React, { useEffect, useRef, useState, useCallback } from 'react';
import * as d3 from 'd3';
import * as dc from 'dc';
import crossfilter from 'crossfilter2';
import { generateBuildingIoTData } from '../data/iotDataGenerator';
import SelectionHistory from './SelectionHistory';
import './BuildingDashboard.css';

const BuildingDashboard = () => {
  const temperatureChartRef = useRef(null);
  const powerChartRef = useRef(null);
  const occupancyChartRef = useRef(null);
  const floorChartRef = useRef(null);
  const airQualityChartRef = useRef(null);
  const timeChartRef = useRef(null);
  
  const [selections, setSelections] = useState([]);
  const chartsRef = useRef({});

  const addSelection = useCallback((selectionData) => {
    setSelections(prev => [...prev, selectionData]);
  }, []);

  const resetAllFilters = useCallback(() => {
    dc.filterAll();
    dc.renderAll();
    setSelections([]);
  }, []);

  useEffect(() => {
    const data = generateBuildingIoTData();
    
    const ndx = crossfilter(data);
    
    const temperatureDim = ndx.dimension(d => d.temperature);
    const temperatureGroup = temperatureDim.group(d => Math.floor(d * 2) / 2);
    
    const powerDim = ndx.dimension(d => d.powerConsumption);
    const powerGroup = powerDim.group(d => Math.floor(d / 100) * 100);
    
    const occupancyDim = ndx.dimension(d => d.occupancy);
    const occupancyGroup = occupancyDim.group(d => Math.floor(d / 10) * 10);
    
    const floorDim = ndx.dimension(d => d.floor);
    const floorGroup = floorDim.group();
    
    const airQualityDim = ndx.dimension(d => d.airQuality);
    const airQualityGroup = airQualityDim.group();
    
    const timeDim = ndx.dimension(d => d.date);
    const timeGroup = timeDim.group().reduceSum(d => d.powerConsumption);

    const tempChart = new dc.BarChart(temperatureChartRef.current);
    tempChart
      .width(350)
      .height(200)
      .dimension(temperatureDim)
      .group(temperatureGroup)
      .x(d3.scaleLinear().domain([15, 30]))
      .xAxisLabel('Temperature (°C)')
      .yAxisLabel('Count')
      .elasticY(true)
      .margins({ top: 10, right: 50, bottom: 30, left: 50 })
      .on('filtered', function(chart, filter) {
        if (filter) {
          addSelection({
            chartType: 'temperature',
            dimension: 'temperature',
            range: { min: filter[0], max: filter[1] },
            count: temperatureDim.groupAll().reduceSum(d => 1).value(),
            timestamp: new Date()
          });
        }
      });

    const powerChart = new dc.BarChart(powerChartRef.current);
    powerChart
      .width(350)
      .height(200)
      .dimension(powerDim)
      .group(powerGroup)
      .x(d3.scaleLinear().domain([0, 2000]))
      .xAxisLabel('Power Consumption (W)')
      .yAxisLabel('Count')
      .elasticY(true)
      .margins({ top: 10, right: 50, bottom: 30, left: 50 })
      .on('filtered', function(chart, filter) {
        if (filter) {
          addSelection({
            chartType: 'power',
            dimension: 'powerConsumption',
            range: { min: filter[0], max: filter[1] },
            count: powerDim.groupAll().reduceSum(d => 1).value(),
            timestamp: new Date()
          });
        }
      });

    const occupancyChart = new dc.BarChart(occupancyChartRef.current);
    occupancyChart
      .width(350)
      .height(200)
      .dimension(occupancyDim)
      .group(occupancyGroup)
      .x(d3.scaleLinear().domain([0, 60]))
      .xAxisLabel('Occupancy (people)')
      .yAxisLabel('Count')
      .elasticY(true)
      .margins({ top: 10, right: 50, bottom: 30, left: 50 })
      .on('filtered', function(chart, filter) {
        if (filter) {
          addSelection({
            chartType: 'occupancy',
            dimension: 'occupancy',
            range: { min: filter[0], max: filter[1] },
            count: occupancyDim.groupAll().reduceSum(d => 1).value(),
            timestamp: new Date()
          });
        }
      });

    const floorChart = new dc.RowChart(floorChartRef.current);
    floorChart
      .width(350)
      .height(200)
      .dimension(floorDim)
      .group(floorGroup)
      .elasticX(true)
      .margins({ top: 10, right: 10, bottom: 20, left: 80 })
      .on('filtered', function(chart, filter) {
        if (filter) {
          addSelection({
            chartType: 'floor',
            dimension: 'floor',
            filter: Array.isArray(filter) ? filter.join(', ') : filter,
            count: floorDim.groupAll().reduceSum(d => 1).value(),
            timestamp: new Date()
          });
        }
      });

    const airQualityChart = new dc.PieChart(airQualityChartRef.current);
    airQualityChart
      .width(350)
      .height(200)
      .dimension(airQualityDim)
      .group(airQualityGroup)
      .innerRadius(30)
      .colors(d3.scaleOrdinal().domain(['Good', 'Moderate', 'Poor']).range(['#2E8B57', '#FFD700', '#DC143C']))
      .on('filtered', function(chart, filter) {
        if (filter) {
          addSelection({
            chartType: 'airQuality',
            dimension: 'airQuality',
            filter: Array.isArray(filter) ? filter.join(', ') : filter,
            count: airQualityDim.groupAll().reduceSum(d => 1).value(),
            timestamp: new Date()
          });
        }
      });

    const timeChart = new dc.LineChart(timeChartRef.current);
    timeChart
      .width(750)
      .height(200)
      .dimension(timeDim)
      .group(timeGroup)
      .x(d3.scaleTime().domain(d3.extent(data, d => d.date)))
      .xAxisLabel('Date')
      .yAxisLabel('Total Power Consumption (W)')
      .elasticY(true)
      .brushOn(true)
      .margins({ top: 10, right: 50, bottom: 30, left: 80 })
      .on('filtered', function(chart, filter) {
        if (filter) {
          addSelection({
            chartType: 'timeline',
            dimension: 'date',
            range: { 
              min: filter[0].toLocaleDateString(), 
              max: filter[1].toLocaleDateString() 
            },
            count: timeDim.groupAll().reduceSum(d => 1).value(),
            timestamp: new Date()
          });
        }
      });

    // Store chart references for programmatic filtering
    chartsRef.current = {
      temperature: tempChart,
      powerConsumption: powerChart,
      occupancy: occupancyChart,
      floor: floorChart,
      airQuality: airQualityChart,
      date: timeChart
    };

    dc.renderAll();

    return () => {
      dc.deregisterAllCharts();
      chartsRef.current = {};
    };
  }, [addSelection]);

  const applyFilterFromQuery = useCallback(async (actionData) => {
    const { chartType, range, values } = actionData;
    const chart = chartsRef.current[chartType];
    
    if (!chart) {
      console.error(`Chart not found: ${chartType}`);
      return false;
    }

    try {
      if (range) {
        // Apply range filter for bar charts
        chart.filter([range.min, range.max]);
      } else if (values) {
        // Apply discrete values filter for row/pie charts
        chart.filter(null); // Clear existing filter first
        values.forEach(value => {
          chart.filter(value);
        });
      }

      dc.renderAll();
      return true;
    } catch (error) {
      console.error('Error applying filter:', error);
      return false;
    }
  }, []);

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h1>Building IoT Dashboard</h1>
        <button onClick={resetAllFilters} className="reset-button">
          Reset All Filters
        </button>
      </div>
      
      <div className="dashboard-content">
        <div className="main-content">
          <div className="metrics-row">
            <div className="metric-card">
              <h3>Total Sensors</h3>
              <div className="metric-value">125</div>
            </div>
            <div className="metric-card">
              <h3>Active Alarms</h3>
              <div className="metric-value">7</div>
            </div>
            <div className="metric-card">
              <h3>Energy Efficiency</h3>
              <div className="metric-value">87%</div>
            </div>
            <div className="metric-card">
              <h3>Avg Temperature</h3>
              <div className="metric-value">22.3°C</div>
            </div>
          </div>

          <div className="charts-container">
            <div className="chart-row">
              <div className="chart-card">
                <h3>Temperature Distribution</h3>
                <div ref={temperatureChartRef}></div>
              </div>
              <div className="chart-card">
                <h3>Power Consumption</h3>
                <div ref={powerChartRef}></div>
              </div>
            </div>
            
            <div className="chart-row">
              <div className="chart-card">
                <h3>Occupancy Levels</h3>
                <div ref={occupancyChartRef}></div>
              </div>
              <div className="chart-card">
                <h3>Floor Distribution</h3>
                <div ref={floorChartRef}></div>
              </div>
            </div>
            
            <div className="chart-row">
              <div className="chart-card">
                <h3>Air Quality Status</h3>
                <div ref={airQualityChartRef}></div>
              </div>
              <div className="chart-card wide">
                <h3>Power Consumption Timeline</h3>
                <div ref={timeChartRef}></div>
              </div>
            </div>
          </div>
        </div>

        <div className="sidebar">
          <SelectionHistory 
            selections={selections} 
            onApplyFilter={applyFilterFromQuery}
          />
        </div>
      </div>
    </div>
  );
};

export default BuildingDashboard;