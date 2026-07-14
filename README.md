# RetinaSight – Phase 1: Data Engineering & Preprocessing

This branch contains the first development phase of RetinaSight.

## Objectives
- Dataset acquisition and inspection
- Exploratory Data Analysis (EDA)
- Image preprocessing (Bell Crop, CLAHE)
- Data pipeline and augmentation
- Train/Validation/Test split

## Structure
```
model/
├── notebooks/
├── src/
├── data/
├── configs/
└── outputs/
```

## Status
🚧 In Progress

---

## Model Connectivity (React + Express + Python)

To connect your PyTorch model to the Node/Express backend and React frontend, use one of the following methods:

### Method 1: Python Microservice + Express Proxy (Highly Recommended)
Since PyTorch model loading takes 2–4 seconds, running a standalone Python microservice allows you to keep the model loaded in RAM, achieving **under 100ms** response times.

#### 1. Express Backend (Node.js)
Receives the file upload from React, forwards it to Python, and returns the response:
```javascript
// Express Server (npm install express multer axios form-data)
const express = require('express');
const multer = require('multer');
const axios = require('axios');
const FormData = require('form-data');
const upload = multer({ storage: multer.memoryStorage() });

const app = express();

app.post('/api/predict', upload.single('file'), async (req, res) => {
    try {
        const form = new FormData();
        form.append('file', req.file.buffer, {
            filename: req.file.originalname,
            contentType: req.file.mimetype,
        });

        // Forward the image file to Python microservice on Port 8000
        const pythonResponse = await axios.post('http://127.0.0.1:8000/predict', form, {
            headers: form.getHeaders(),
        });

        res.json(pythonResponse.data);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.listen(3000, () => console.log('Express running on port 3000'));
```

#### 2. Python Microservice (`microservice.py`)
Loaded once in memory to serve predictions:
```python
from fastapi import FastAPI, File, UploadFile
from PIL import Image
import io
import sys
from pathlib import Path

# Add model source directory to path
sys.path.insert(0, str(Path(__file__).parent / "model" / "src"))
from preprocessing import preprocess_image
from inference import RetinaSightPredictor

app = FastAPI()
predictor = RetinaSightPredictor()

@app.post("/predict")
async def predict(file: UploadFile = File(...)):
    img_bytes = await file.read()
    raw_img = Image.open(io.BytesIO(img_bytes))
    processed = preprocess_image(raw_img)
    return predictor.predict(processed)

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, port=8000)
```

---

### Method 2: Spawn Python Child Process in Express
If you want to avoid running two servers, Express can spawn the python prediction script directly. *Note: This will reload the PyTorch framework and weights on every request, adding 2–4 seconds of latency.*

```javascript
const { spawn } = require('child_process');
const path = require('path');
const multer = require('multer');
const upload = multer({ dest: 'uploads/' });

app.post('/api/predict', upload.single('file'), (req, res) => {
    const tempFilePath = req.file.path;
    
    // Spawn predict_raw_image.py process
    const pythonProcess = spawn('python', [
        path.join(__dirname, 'model/scripts/predict_raw_image.py'),
        tempFilePath
    ]);

    let dataBuffer = '';
    pythonProcess.stdout.on('data', (data) => {
        dataBuffer += data.toString();
    });

    pythonProcess.on('close', (code) => {
        try {
            const jsonStart = dataBuffer.indexOf('{');
            const jsonEnd = dataBuffer.lastIndexOf('}') + 1;
            const result = JSON.parse(dataBuffer.substring(jsonStart, jsonEnd));
            res.json(result);
        } catch (e) {
            res.status(500).json({ error: "Failed to parse script output" });
        }
    });
});
```

---

### React Frontend Integration
In your React code, grab the uploaded image file and POST it as `FormData` to your Express endpoint:

```jsx
import React, { useState } from 'react';

export default function RetinaApp() {
  const [image, setImage] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const handlePredict = async () => {
    if (!image) return;
    setLoading(true);
    
    const formData = new FormData();
    formData.append('file', image);

    try {
      const response = await fetch('/api/predict', {
        method: 'POST',
        body: formData,
      });
      const data = await response.json();
      setResult(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <input type="file" onChange={(e) => setImage(e.target.files[0])} />
      <button onClick={handlePredict} disabled={loading}>
        {loading ? 'Analyzing...' : 'Diagnose'}
      </button>
      
      {result && (
        <div>
          <h3>Prediction: {result.predicted_class_name}</h3>
          <p>Confidence: {(result.confidence * 100).toFixed(2)}%</p>
        </div>
      )}
    </div>
  );
}
```