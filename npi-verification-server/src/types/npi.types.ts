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
    organizational_subpart?: string;
  };
  addresses: NPIAddress[];
  taxonomies: NPITaxonomy[];
  identifiers?: NPIIdentifier[];
  other_names?: NPIOtherName[];
  endpoints?: NPIEndpoint[];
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

export interface NPIOtherName {
  type: string;
  code: string;
  first_name?: string;
  last_name?: string;
  middle_name?: string;
  prefix?: string;
  suffix?: string;
  credential?: string;
}

export interface NPIEndpoint {
  endpointType: string;
  endpointTypeDescription: string;
  endpoint: string;
  endpointDescription?: string;
}

export interface NPIResponse {
  result_count: number;
  results: NPIProvider[];
}

export interface VerificationRequest {
  npiNumber?: string;
  firstName?: string;
  lastName?: string;
  licenseNumber?: string;
  state?: string;
}

export interface VerificationResult {
  isValid: boolean;
  provider?: NPIProvider;
  matchedFields: string[];
  professionalType?: string;
  licenseStatus?: string;
  errors?: string[];
}