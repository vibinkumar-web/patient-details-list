// server.js
const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const { v4: uuidv4 } = require('uuid');

const app = express();
app.use(cors());
app.use(bodyParser.json());

// In-memory database (replace with real database in production)
let patients = {};

// Get all patients
app.get('/patients', (req, res) => {
  res.json(Object.values(patients));
});

// Create new patient
app.post('/patients', (req, res) => {
  const id = uuidv4();
  const patient = { id, ...req.body };
  patients[id] = patient;
  res.status(201).json(patient);
});

// Get single patient
app.get('/patients/:id', (req, res) => {
  const patient = patients[req.params.id];
  if (patient) {
    res.json(patient);
  } else {
    res.status(404).json({ error: 'Patient not found' });
  }
});

// Update patient
app.put('/patients/:id', (req, res) => {
  const id = req.params.id;
  if (patients[id]) {
    patients[id] = { ...patients[id], ...req.body };
    res.json(patients[id]);
  } else {
    res.status(404).json({ error: 'Patient not found' });
  }
});

// Delete patient
app.delete('/patients/:id', (req, res) => {
  const id = req.params.id;
  if (patients[id]) {
    delete patients[id];
    res.status(204).end();
  } else {
    res.status(404).json({ error: 'Patient not found' });
  }
});

const PORT = 3000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});