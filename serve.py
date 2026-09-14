#!/usr/bin/env python3
"""
Launcher script for ITU LaTeX Exam Studio.
Run with: python serve.py
"""

import sys
import os

# Ensure workspace root is in python path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from exam_latex.server import run_server

if __name__ == "__main__":
    port = 8000
    if len(sys.argv) > 1:
        try:
            port = int(sys.argv[1])
        except ValueError:
            pass
    run_server(port)
