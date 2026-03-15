#!/bin/bash

echo "Checking and installing dependencies..."
npm install

echo "Starting the development server and opening the browser..."
npm run dev -- --open
