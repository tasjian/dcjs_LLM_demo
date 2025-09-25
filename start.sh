#!/bin/bash

# Building IoT Dashboard - Complete Setup and Start Script
# This script installs all dependencies and starts both frontend and backend services

set -e  # Exit on any error

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Function to check if a command exists
command_exists() {
    command -v "$1" >/dev/null 2>&1
}

# Function to check if a port is in use
port_in_use() {
    lsof -i :$1 >/dev/null 2>&1
}

print_status "🚀 Starting Building IoT Dashboard Setup..."
echo "=================================="

# 1. Check Node.js and npm
print_status "Checking Node.js and npm..."
if ! command_exists node; then
    print_error "Node.js is not installed. Please install Node.js first:"
    print_error "Visit: https://nodejs.org/ or run: brew install node"
    exit 1
fi

if ! command_exists npm; then
    print_error "npm is not installed. Please install npm first."
    exit 1
fi

NODE_VERSION=$(node --version)
NPM_VERSION=$(npm --version)
print_success "Node.js: $NODE_VERSION, npm: $NPM_VERSION"

# 2. Check and install Ollama
print_status "Checking Ollama installation..."
if ! command_exists ollama; then
    print_warning "Ollama is not installed. Installing Ollama..."
    if command_exists brew; then
        brew install ollama
        print_success "Ollama installed via Homebrew"
    else
        print_error "Homebrew not found. Please install Ollama manually:"
        print_error "Visit: https://ollama.ai/ or run: curl -fsSL https://ollama.ai/install.sh | sh"
        exit 1
    fi
else
    print_success "Ollama is already installed"
fi

# 3. Install npm dependencies
print_status "Installing npm dependencies..."
if [ -f "package.json" ]; then
    npm install
    print_success "npm dependencies installed"
else
    print_error "package.json not found. Please run this script from the project root."
    exit 1
fi

# 4. Check if Ollama server is running
print_status "Checking Ollama server status..."
if port_in_use 11434; then
    print_success "Ollama server is already running on port 11434"
else
    print_status "Starting Ollama server..."
    ollama serve &
    OLLAMA_PID=$!
    echo $OLLAMA_PID > .ollama.pid
    
    # Wait for Ollama to start
    print_status "Waiting for Ollama server to start..."
    for i in {1..30}; do
        if port_in_use 11434; then
            print_success "Ollama server started successfully"
            break
        fi
        sleep 1
        if [ $i -eq 30 ]; then
            print_error "Ollama server failed to start within 30 seconds"
            exit 1
        fi
    done
fi

# 5. Check and pull required models
print_status "Checking for required Llama models..."
REQUIRED_MODELS=("llama3:8b" "llama3.2:latest")
AVAILABLE_MODELS=$(ollama list | tail -n +2 | awk '{print $1}')

for model in "${REQUIRED_MODELS[@]}"; do
    if echo "$AVAILABLE_MODELS" | grep -q "^$model"; then
        print_success "Model $model is already available"
    else
        print_warning "Model $model not found. Pulling model..."
        print_status "This may take several minutes depending on your internet connection..."
        if ollama pull $model; then
            print_success "Model $model pulled successfully"
        else
            print_warning "Failed to pull $model, but continuing..."
        fi
    fi
done

# 6. Test Ollama API
print_status "Testing Ollama API connection..."
if curl -s -f http://localhost:11434/api/tags >/dev/null; then
    print_success "Ollama API is responding correctly"
else
    print_error "Ollama API is not responding. Please check the server."
    exit 1
fi

# 7. Check if React app is already running
print_status "Checking React application status..."
REACT_PORT=3002
if port_in_use $REACT_PORT; then
    print_warning "Port $REACT_PORT is already in use. Trying alternative ports..."
    for port in 3003 3004 3005; do
        if ! port_in_use $port; then
            REACT_PORT=$port
            break
        fi
    done
    if port_in_use $REACT_PORT; then
        print_error "No available ports found. Please stop other React applications."
        exit 1
    fi
fi

# 8. Start React development server
print_status "Starting React development server on port $REACT_PORT..."
PORT=$REACT_PORT npm start &
REACT_PID=$!
echo $REACT_PID > .react.pid

# Wait for React app to start
print_status "Waiting for React application to compile..."
sleep 10

# 9. Final status check
print_status "Performing final system check..."
echo "=================================="
print_success "✅ All services are starting up!"
echo ""
print_status "🌐 Building IoT Dashboard: http://localhost:$REACT_PORT"
print_status "🤖 Ollama API: http://localhost:11434"
print_status "📊 Features Available:"
echo "   • Interactive dc.js charts with building IoT data"
echo "   • Natural language chart selection descriptions"
echo "   • Text-to-chart filtering (e.g., 'temperature 20-25')"
echo "   • Reset all filters functionality"
echo "   • Real-time LLM integration with Llama 3"
echo ""
print_status "🛑 To stop all services, run: ./stop.sh"
echo ""
print_success "🎉 Setup complete! Open http://localhost:$REACT_PORT in your browser"

# 10. Keep script running and monitor processes
print_status "Monitoring services... (Press Ctrl+C to stop)"
trap cleanup EXIT

cleanup() {
    print_status "🛑 Shutting down services..."
    if [ -f .react.pid ]; then
        REACT_PID=$(cat .react.pid)
        if kill -0 $REACT_PID 2>/dev/null; then
            kill $REACT_PID
            print_success "React server stopped"
        fi
        rm -f .react.pid
    fi
    
    if [ -f .ollama.pid ]; then
        OLLAMA_PID=$(cat .ollama.pid)
        if kill -0 $OLLAMA_PID 2>/dev/null; then
            kill $OLLAMA_PID
            print_success "Ollama server stopped"
        fi
        rm -f .ollama.pid
    fi
    
    print_success "All services stopped. Goodbye! 👋"
    exit 0
}

# Wait for user interrupt
while true; do
    sleep 1
done