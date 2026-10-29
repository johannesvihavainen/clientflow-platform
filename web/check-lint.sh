#!/bin/bash
cd /Users/johannes/Documents/road-to-1k-per-month/clientflow-platform/web
npx eslint '.**/*.{tsx,ts}' --max-warnings=0 2>&1
