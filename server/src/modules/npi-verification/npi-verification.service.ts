import { Injectable } from '@nestjs/common';
import axios from 'axios';

export interface NPIProvider {
  number: string;
  basic: {
    first_name?: string;
    last_name?: string;
    middle_name?: string;
    credential?: string;
    sole_proprietor?: string;
    gender?: string;
    enumeration_date?: string;
    last_updated?: string;
    status?: string;
    name?: string;
  };
  addresses: NPIAddress[];
  taxonomies: NPITaxonomy[];
  identifiers?: NPIIdentifier[];
}

export interface NPIAddress {
  country_code: string;
  country_name: string;
  address_purpose: string;
  address_type: string;
  address_1: string;
  address_2?: string;
  city: string;
  state: string;
  postal_code: string;
  telephone_number?: string;
  fax_number?: string;
}

export interface NPITaxonomy {
  code: string;
  desc: string;
  primary: boolean;
  state?: string;
  license?: string;
}

export interface NPIIdentifier {
  code: string;
  desc: string;
  identifier: string;
  state?: string;
}

export interface NPIResponse {
  result_count: number;
  results: NPIProvider[];
}

export interface NPIVerificationResult {
  isValid: boolean;
  provider?: NPIProvider;
  matchedFields: string[];
  professionalType?: string;
  licenseStatus?: string;
  errors?: string[];
}

@Injectable()
export class NPIVerificationService {
  private readonly baseUrl = 'https://npiregistry.cms.hhs.gov/api';
  private readonly version = '2.1';

  async verifyByLicense(
    firstName: string,
    lastName: string,
    licenseNumber?: string,
    state?: string,
  ): Promise<NPIVerificationResult> {
    try {
      // Search by name first
      const providers = await this.searchByName(firstName, lastName, state);

      if (providers.length === 0) {
        return {
          isValid: false,
          matchedFields: [],
          errors: ['No providers found with given name'],
        };
      }

      // Find best match
      const provider = this.findBestMatch(
        providers,
        firstName,
        lastName,
        licenseNumber,
      );

      if (!provider) {
        return {
          isValid: false,
          matchedFields: [],
          errors: ['No matching provider found'],
        };
      }

      const matchedFields: string[] = [];

      // Check name matches
      if (
        this.normalizeString(firstName) ===
        this.normalizeString(provider.basic.first_name || '')
      ) {
        matchedFields.push('firstName');
      }
      if (
        this.normalizeString(lastName) ===
        this.normalizeString(provider.basic.last_name || '')
      ) {
        matchedFields.push('lastName');
      }

      // Check license number if provided
      if (licenseNumber) {
        const licenseMatch = provider.taxonomies.some(
          (tax) => tax.license && tax.license === licenseNumber,
        );

        if (licenseMatch) {
          matchedFields.push('licenseNumber');
        }
      }

      const professionalType = this.determineProfessionalType(provider);
      const licenseStatus = this.determineLicenseStatus(provider);

      return {
        isValid: true,
        provider,
        matchedFields,
        professionalType,
        licenseStatus,
      };
    } catch (error) {
      return {
        isValid: false,
        matchedFields: [],
        errors: [
          `Verification failed: ${
            error instanceof Error ? error.message : 'Unknown error'
          }`,
        ],
      };
    }
  }

  async searchByNPI(npiNumber: string): Promise<NPIProvider | null> {
    try {
      const response = await axios.get<NPIResponse>(`${this.baseUrl}`, {
        params: {
          number: npiNumber,
          version: this.version,
        },
        timeout: 10000,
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

  private async searchByName(
    firstName: string,
    lastName: string,
    state?: string,
  ): Promise<NPIProvider[]> {
    try {
      const params: any = {
        first_name: firstName,
        last_name: lastName,
        version: this.version,
        limit: 10,
      };

      if (state) {
        params.state = state;
      }

      const response = await axios.get<NPIResponse>(`${this.baseUrl}`, {
        params,
        timeout: 10000,
      });

      return response.data.results || [];
    } catch (error) {
      console.error('Error searching NPI by name:', error);
      throw new Error('Failed to search NPI by name');
    }
  }

  private findBestMatch(
    providers: NPIProvider[],
    firstName: string,
    lastName: string,
    licenseNumber?: string,
  ): NPIProvider | null {
    let bestMatch: NPIProvider | null = null;
    let bestScore = 0;

    for (const provider of providers) {
      let score = 0;

      // Name matching (higher weight)
      if (
        this.normalizeString(firstName) ===
        this.normalizeString(provider.basic.first_name || '')
      ) {
        score += 3;
      }
      if (
        this.normalizeString(lastName) ===
        this.normalizeString(provider.basic.last_name || '')
      ) {
        score += 3;
      }

      // License number matching (highest weight)
      if (licenseNumber) {
        const licenseMatch = provider.taxonomies.some(
          (tax) => tax.license && tax.license === licenseNumber,
        );

        if (licenseMatch) score += 5;
      }

      // Active status
      if (provider.basic.status === 'A') score += 1;

      if (score > bestScore) {
        bestScore = score;
        bestMatch = provider;
      }
    }

    return bestMatch;
  }

  private determineProfessionalType(provider: NPIProvider): string {
    const primaryTaxonomy = provider.taxonomies.find((t) => t.primary);

    if (!primaryTaxonomy) return 'OTHER';

    const code = primaryTaxonomy.code;
    const desc = primaryTaxonomy.desc.toLowerCase();

    // Map to your enum values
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
    if (provider.basic.status === 'A') {
      return 'ACTIVE';
    }
    if (provider.basic.status === 'D') {
      return 'DEACTIVATED';
    }
    return 'UNKNOWN';
  }

  private normalizeString(str: string): string {
    return str
      .toLowerCase()
      .trim()
      .replace(/[^a-z]/g, '');
  }
}
