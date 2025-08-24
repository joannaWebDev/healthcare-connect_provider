import { Request, Response } from 'express';
import { NPIService } from '../services/npiService';
import { VerificationRequest } from '../types/npi.types';

export class VerificationController {
  private npiService: NPIService;

  constructor() {
    this.npiService = new NPIService();
  }

  async verifyProvider(req: Request, res: Response): Promise<void> {
    try {
      const verificationRequest: VerificationRequest = req.body;

      // Validate request
      if (!verificationRequest.npiNumber && 
          (!verificationRequest.firstName || !verificationRequest.lastName)) {
        res.status(400).json({
          error: 'Either NPI number or first/last name is required'
        });
        return;
      }

      const result = await this.npiService.verifyHealthcareProfessional(verificationRequest);
      
      res.json(result);
    } catch (error) {
      console.error('Verification error:', error);
      res.status(500).json({
        error: 'Internal server error during verification'
      });
    }
  }

  async searchByNPI(req: Request, res: Response): Promise<void> {
    try {
      const { npiNumber } = req.params;

      if (!npiNumber || !/^\d{10}$/.test(npiNumber)) {
        res.status(400).json({
          error: 'Invalid NPI number format. Must be 10 digits.'
        });
        return;
      }

      const provider = await this.npiService.searchByNPI(npiNumber);
      
      if (!provider) {
        res.status(404).json({
          error: 'Provider not found'
        });
        return;
      }

      res.json(provider);
    } catch (error) {
      console.error('NPI search error:', error);
      res.status(500).json({
        error: 'Internal server error during NPI search'
      });
    }
  }

  async searchByName(req: Request, res: Response): Promise<void> {
    try {
      const { firstName, lastName, state } = req.query;

      if (!firstName || !lastName) {
        res.status(400).json({
          error: 'First name and last name are required'
        });
        return;
      }

      const providers = await this.npiService.searchByName(
        firstName as string, 
        lastName as string,
        state as string
      );

      res.json({
        count: providers.length,
        providers
      });
    } catch (error) {
      console.error('Name search error:', error);
      res.status(500).json({
        error: 'Internal server error during name search'
      });
    }
  }

  async healthCheck(req: Request, res: Response): Promise<void> {
    res.json({
      status: 'healthy',
      service: 'healthcare-verification-server',
      timestamp: new Date().toISOString()
    });
  }
}