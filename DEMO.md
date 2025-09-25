# 🚀 Quick Demo Guide

## Start Everything

```bash
# One command to rule them all!
./start.sh
```

This will automatically:
- ✅ Check all dependencies
- ✅ Install missing components
- ✅ Start Ollama server
- ✅ Download AI models
- ✅ Launch React dashboard
- ✅ Open browser to http://localhost:3002

## Test the Features

### 1. **Interactive Charts** (Click & Drag)
- Drag on the temperature bar chart to select 20-25°C range
- Click on "Floor 3" in the floor chart
- Select "Good" in the air quality pie chart

### 2. **AI Text Queries** (Type in bottom panel)
Try these exact commands:
```
temperature between 22-26
show floor 2
power above 800
occupancy 15-35
good air quality
```

### 3. **Reset Everything**
- Click the red "Reset All Filters" button at top-right

## Stop Everything

```bash
# Clean shutdown of all services
./stop.sh
```

## Alternative Commands

```bash
# Using npm scripts
npm run setup    # Same as ./start.sh
npm run stop     # Same as ./stop.sh
npm run dev      # Same as ./start.sh

# Manual start (if you prefer)
npm install
ollama serve &
ollama pull llama3:8b
PORT=3002 npm start
```

## Expected Results

- **Dashboard loads** at http://localhost:3002
- **LLM status shows** "🟢 LLM Connected" 
- **Charts are interactive** and cross-filter
- **Text queries work** and show in history
- **Selection history** displays AI descriptions

## Troubleshooting

If something goes wrong:

```bash
# Check what's running
lsof -i :3002   # React app
lsof -i :11434  # Ollama API

# Check Ollama status
ollama list
curl http://localhost:11434/api/tags

# Restart everything
./stop.sh
./start.sh
```

## Demo Flow (2 minutes)

1. **Start**: `./start.sh` → wait for "Setup complete!"
2. **Open**: Browser opens to http://localhost:3002
3. **Click**: Drag on temperature chart (watch other charts filter)
4. **Type**: "show floor 3" in the text input → see it apply
5. **Reset**: Click red "Reset All Filters" button
6. **Stop**: `./stop.sh` when done

**That's it! 🎉**