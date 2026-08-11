# Architecture

## Free path

GitHub Pages
    ↓
QBridge browser app
    ↓
JavaScript intent parser
    ↓
local quantum engine
    ↓
visual result

## OQTOPUS path

GitHub Pages
    ↓
QBridge browser app
    ↓
HTTPS fetch
    ↓
OQTOPUS User API `/task`
    ↓
configured device/backend

The second path only works if you have a real OQTOPUS deployment whose User API permits browser access (CORS) and whose authentication is appropriate for browser clients.

For a production service, use:

Browser
  ↓
your backend/serverless function
  ↓
OQTOPUS

This keeps credentials off the public website.
