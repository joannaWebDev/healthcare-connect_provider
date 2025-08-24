# Healthcare Verification Server

A Node.js/Express server that integrates with the National Provider Identifier (NPI) Registry API to verify healthcare professionals for the Healthcare Connect Platform.

## Features

- **NPI Verification**: Verify healthcare professionals using their NPI number
- **Name Search**: Search providers by first/last name and state
- **Professional Type Mapping**: Maps NPI taxonomy codes to platform professional types
- **License Validation**: Validates license numbers and status
- **RESTful API**: Clean REST endpoints for verification services

## API Endpoints

### Health Check
- `GET /health` - Server health status

### Verification
- `POST /api/verify` - Verify a healthcare professional
- `GET /api/npi/:npiNumber` - Get provider by NPI number
- `GET /api/search?firstName=&lastName=&state=` - Search providers by name

## Usage

### Verify Provider
```bash
curl -X POST http://localhost:3001/api/verify \
  -H "Content-Type: application/json" \
  -d '{
    "npiNumber": "1234567890",
    "firstName": "John",
    "lastName": "Doe",
    "licenseNumber": "RN123456",
    "state": "CA"
  }'
```

### Search by NPI
```bash
curl http://localhost:3001/api/npi/1234567890
```

### Search by Name
```bash
curl "http://localhost:3001/api/search?firstName=John&lastName=Doe&state=CA"
```

## Installation

1. Install dependencies:
```bash
npm install
```

2. Copy environment file:
```bash
cp .env.example .env
```

3. Start development server:
```bash
npm run dev
```

4. Build for production:
```bash
npm run build
npm start
```

## Integration with Main Platform

This server can be integrated with your main healthcare platform by:

1. Calling verification endpoints during professional registration
2. Validating license numbers and expiry dates
3. Auto-populating professional information from NPI data
4. Verifying provider credentials before approving applications

## Professional Type Mapping

The server maps NPI taxonomy codes to your platform's professional types:

- `163W*` → `REGISTERED_NURSE`
- `164W*` → `LICENSED_PRACTICAL_NURSE`  
- `376K*` → `CERTIFIED_NURSING_ASSISTANT`
- `225X*` → `PHYSICAL_THERAPIST`
- `224Z*` → `OCCUPATIONAL_THERAPIST`
- `227800*` → `RESPIRATORY_THERAPIST`
- `367A*` → `MEDICAL_ASSISTANT`