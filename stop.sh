#!/bin/bash

# Building IoT Dashboard - Stop Script
# This script stops all running services

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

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

print_status "🛑 Stopping Building IoT Dashboard services..."

# Stop React development server
if [ -f .react.pid ]; then
    REACT_PID=$(cat .react.pid)
    if kill -0 $REACT_PID 2>/dev/null; then
        print_status "Stopping React development server (PID: $REACT_PID)..."
        kill $REACT_PID
        print_success "React server stopped"
    else
        print_warning "React server process not found"
    fi
    rm -f .react.pid
else
    print_warning "No React server PID file found"
fi

# Stop Ollama server
if [ -f .ollama.pid ]; then
    OLLAMA_PID=$(cat .ollama.pid)
    if kill -0 $OLLAMA_PID 2>/dev/null; then
        print_status "Stopping Ollama server (PID: $OLLAMA_PID)..."
        kill $OLLAMA_PID
        print_success "Ollama server stopped"
    else
        print_warning "Ollama server process not found"
    fi
    rm -f .ollama.pid
else
    print_warning "No Ollama server PID file found"
fi

# Additional cleanup - kill any remaining processes on common ports
print_status "Cleaning up any remaining processes..."

# Kill processes on React ports
for port in 3000 3001 3002 3003 3004 3005; do
    PID=$(lsof -ti :$port 2>/dev/null)
    if [ ! -z "$PID" ]; then
        print_status "Killing process on port $port (PID: $PID)"
        kill $PID 2>/dev/null || true
    fi
done

# Kill processes on Ollama port
PID=$(lsof -ti :11434 2>/dev/null)
if [ ! -z "$PID" ]; then
    print_status "Killing process on port 11434 (PID: $PID)"
    kill $PID 2>/dev/null || true
fi

print_success "✅ All services stopped successfully!"
print_status "To restart, run: ./start.sh"