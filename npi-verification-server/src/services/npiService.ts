import axios from 'axios';
import { NPIResponse, NPIProvider, VerificationRequest, VerificationResult } from '../types/npi.types';

export class NPIService {
  private readonly baseUrl = 'https://npiregistry.cms.hhs.gov/api';
  private readonly version = '2.1';

  async searchByNPI(npiNumber: string): Promise<NPIProvider | null> {
    try {
      const response = await axios.get<NPIResponse>(`${this.baseUrl}`, {
        params: {
          number: npiNumber,
          version: this.version
        },
        timeout: 10000
      });

      if (response.data.result_count > 0) {
        return response.data.results[0];
      }
      return null;
    } catch (error) {
      console.error('Error fetching NPI data:', error);
      throw new Error('Failed to fetch NPI data');
    }
  }

  async searchByName(firstName: string, lastName: string, state?: string): Promise<NPIProvider[]> {
    try {
      const params: any = {
        first_name: firstName,
        last_name: lastName,
        version: this.version,
        limit: 10
      };

      if (state) {
        params.state = state;
      }

      const response = await axios.get<NPIResponse>(`${this.baseUrl}`, {
        params,
        timeout: 10000
      });

      return response.data.results || [];
    } catch (error) {
      console.error('Error searching NPI by name:', error);
      throw new Error('Failed to search NPI by name');
    }
  }

  async verifyHealthcareProfessional(request: VerificationRequest): Promise<VerificationResult> {
    try {
      let provider: NPIProvider | null = null;
      const matchedFields: string[] = [];
      const errors: string[] = [];

      // Search by NPI number first if provided
      if (request.npiNumber) {
        provider = await this.searchByNPI(request.npiNumber);
        if (provider) {
          matchedFields.push('npiNumber');
        } else {
          errors.push('NPI number not found');
        }
      }

      // If no NPI match and name provided, search by name
      if (!provider && request.firstName && request.lastName) {
        const providers = await this.searchByName(
          request.firstName,
          request.lastName,
          request.state
        );

        if (providers.length > 0) {
          // Find best match
          provider = this.findBestMatch(providers, request);
          if (provider) {
            matchedFields.push('name');
          }
        } else {
          errors.push('No providers found with given name');
        }
      }

      if (!provider) {
        return {
          isValid: false,
          matchedFields: [],
          errors
        };
      }

      // Verify additional fields if provided
      if (request.firstName && provider.basic.first_name) {
        const match = this.normalizeString(request.firstName) === 
                     this.normalizeString(provider.basic.first_name);
        if (match) matchedFields.push('firstName');
      }

      if (request.lastName && provider.basic.last_name) {
        const match = this.normalizeString(request.lastName) === 
                     this.normalizeString(provider.basic.last_name);
        if (match) matchedFields.push('lastName');
      }

      // Check license number in taxonomies
      if (request.licenseNumber) {
        const licenseMatch = provider.taxonomies.some(tax => 
          tax.license && tax.license === request.licenseNumber
        );
        if (licenseMatch) matchedFields.push('licenseNumber');
      }

      const professionalType = this.determineProfessionalType(provider);
      const licenseStatus = this.determineLicenseStatus(provider);

      return {
        isValid: true,
        provider,
        matchedFields,
        professionalType,
        licenseStatus,
        errors: errors.length > 0 ? errors : undefined
      };

    } catch (error) {
      return {
        isValid: false,
        matchedFields: [],
        errors: [`Verification failed: ${error instanceof Error ? error.message : 'Unknown error'}`]
      };
    }
  }

  private findBestMatch(providers: NPIProvider[], request: VerificationRequest): NPIProvider | null {
    // Simple scoring system to find best match
    let bestMatch: NPIProvider | null = null;
    let bestScore = 0;

    for (const provider of providers) {
      let score = 0;

      // Name matching
      if (request.firstName && provider.basic.first_name) {
        if (this.normalizeString(request.firstName) === this.normalizeString(provider.basic.first_name)) {
          score += 2;
        }
      }

      if (request.lastName && provider.basic.last_name) {
        if (this.normalizeString(request.lastName) === this.normalizeString(provider.basic.last_name)) {
          score += 2;
        }
      }

      // License number matching
      if (request.licenseNumber) {
        const licenseMatch = provider.taxonomies.some(tax => 
          tax.license && tax.license === request.licenseNumber
        );
        if (licenseMatch) score += 3;
      }

      // State matching
      if (request.state) {
        const stateMatch = provider.addresses.some(addr => 
          addr.state === request.state
        );
        if (stateMatch) score += 1;
      }

      if (score > bestScore) {
        bestScore = score;
        bestMatch = provider;
      }
    }

    return bestMatch;
  }

  private determineProfessionalType(provider: NPIProvider): string {
    // Map NPI taxonomies to your professional types
    const primaryTaxonomy = provider.taxonomies.find(t => t.primary);
    if (!primaryTaxonomy) return 'UNKNOWN';

    const code = primaryTaxonomy.code;
    const desc = primaryTaxonomy.desc.toLowerCase();

    // Mapping based on common taxonomy codes
    if (code.startsWith('163W') || desc.includes('registered nurse')) {
      return 'REGISTERED_NURSE';
    }
    if (code.startsWith('164W') || desc.includes('licensed practical nurse')) {
      return 'LICENSED_PRACTICAL_NURSE';
    }
    if (code.startsWith('376K') || desc.includes('nursing assistant')) {
      return 'CERTIFIED_NURSING_ASSISTANT';
    }
    if (code.startsWith('225X') || desc.includes('physical therapist')) {
      return 'PHYSICAL_THERAPIST';
    }
    if (code.startsWith('224Z') || desc.includes('occupational therapist')) {
      return 'OCCUPATIONAL_THERAPIST';
    }
    if (code.startsWith('227800') || desc.includes('respiratory therapist')) {
      return 'RESPIRATORY_THERAPIST';
    }
    if (code.startsWith('367A') || desc.includes('medical assistant')) {
      return 'MEDICAL_ASSISTANT';
    }

    return 'OTHER';
  }

  private determineLicenseStatus(provider: NPIProvider): string {
    // Check if provider is active
    if (provider.basic.status === 'A') {
      return 'ACTIVE';
    }
    if (provider.basic.status === 'D') {
      return 'DEACTIVATED';
    }
    return 'UNKNOWN';
  }

  private normalizeString(str: string): string {
    return str.toLowerCase().trim().replace(/[^a-z]/g, '');
  }
}