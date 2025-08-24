import React, { useEffect, useState } from 'react';
import styled from 'styled-components';
import api from '../services/api';

const Container = styled.div`
  max-width: 1000px;
  margin: 0 auto;
  padding: 32px 24px;
`;

const ProfileHeader = styled.div`
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 32px;
  border-radius: 12px;
  margin-bottom: 32px;
`;

const ProfileName = styled.h1`
  margin: 0 0 8px 0;
  font-size: 2.5rem;
  font-weight: 700;
`;

const ProfileTitle = styled.h2`
  margin: 0 0 16px 0;
  font-size: 1.5rem;
  font-weight: 400;
  opacity: 0.9;
`;

const ProfileStats = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 24px;
  margin-bottom: 32px;
`;

const StatCard = styled.div`
  background: white;
  padding: 24px;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
`;

const StatValue = styled.div`
  font-size: 2rem;
  font-weight: 700;
  color: #667eea;
  margin-bottom: 4px;
`;

const StatLabel = styled.div`
  color: #666;
  font-size: 0.9rem;
  text-transform: uppercase;
  font-weight: 500;
`;

const Section = styled.div`
  background: white;
  padding: 32px;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  margin-bottom: 24px;
`;

const SectionTitle = styled.h3`
  margin: 0 0 24px 0;
  font-size: 1.5rem;
  font-weight: 600;
  color: #333;
`;

const SkillsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 16px;
`;

const SkillCard = styled.div`
  border: 1px solid #e1e5e9;
  padding: 16px;
  border-radius: 8px;
  background: #f8f9fa;
`;

const SkillName = styled.div`
  font-weight: 600;
  color: #333;
  margin-bottom: 4px;
`;

const SkillLevel = styled.div`
  color: #667eea;
  font-weight: 500;
  font-size: 0.9rem;
`;

const SkillYears = styled.div`
  color: #666;
  font-size: 0.85rem;
  margin-top: 4px;
`;

const CertsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 16px;
`;

const CertCard = styled.div`
  border: 1px solid #e1e5e9;
  padding: 20px;
  border-radius: 8px;
  background: white;
  position: relative;
`;

const CertName = styled.div`
  font-weight: 600;
  color: #333;
  margin-bottom: 8px;
`;

const CertIssuer = styled.div`
  color: #666;
  font-size: 0.9rem;
  margin-bottom: 8px;
`;

const CertDates = styled.div`
  color: #888;
  font-size: 0.85rem;
`;

const VerifiedBadge = styled.div`
  position: absolute;
  top: 12px;
  right: 12px;
  background: #28a745;
  color: white;
  padding: 4px 8px;
  border-radius: 12px;
  font-size: 0.75rem;
  font-weight: 500;
`;

const Bio = styled.p`
  line-height: 1.6;
  color: #555;
  font-size: 1.1rem;
`;

const LoadingSpinner = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  height: 200px;
  font-size: 1.2rem;
  color: #667eea;
`;

const ContactInfo = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 16px;
  margin-top: 16px;
`;

const ContactItem = styled.div`
  color: white;
  opacity: 0.9;
`;

const ContactLabel = styled.div`
  font-size: 0.85rem;
  margin-bottom: 4px;
  opacity: 0.8;
`;

const ContactValue = styled.div`
  font-size: 1rem;
  font-weight: 500;
`;

const NPISection = styled.div`
  background: #f8f9fa;
  border: 2px solid #e9ecef;
  border-radius: 12px;
  padding: 24px;
  margin-bottom: 24px;
`;

const NPIHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
`;

const VerifyButton = styled.button`
  background: #667eea;
  color: white;
  border: none;
  padding: 10px 20px;
  border-radius: 6px;
  cursor: pointer;
  font-weight: 500;
  transition: background 0.2s;
  
  &:hover {
    background: #5a67d8;
  }
  
  &:disabled {
    background: #a0aec0;
    cursor: not-allowed;
  }
`;

const NPIStatus = styled.div<{ verified: boolean }>`
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  border-radius: 20px;
  font-weight: 500;
  font-size: 0.9rem;
  background: ${props => props.verified ? '#d4edda' : '#fff3cd'};
  color: ${props => props.verified ? '#155724' : '#856404'};
  border: 1px solid ${props => props.verified ? '#c3e6cb' : '#ffeaa7'};
`;

const NPIInfo = styled.div`
  margin-top: 16px;
  padding: 16px;
  background: white;
  border-radius: 8px;
  border: 1px solid #e1e5e9;
`;

interface ProfessionalProfile {
  id: number;
  professionalType: string;
  licenseNumber: string;
  licenseExpiry: string;
  yearsExperience: number;
  hourlyRate: number | string;
  bio: string;
  isVerified: boolean;
  npiNumber?: string;
  npiVerified?: boolean;
  npiVerifiedAt?: string;
  npiData?: any;
  skills: Array<{
    id: number;
    skill: {
      name: string;
      category: string;
    };
    proficiencyLevel: string;
    yearsUsed: number;
  }>;
  certifications: Array<{
    id: number;
    name: string;
    issuedBy: string;
    issuedDate: string;
    expiryDate: string;
    isVerified: boolean;
  }>;
}

interface User {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  professionalProfile: ProfessionalProfile;
}

export const Profile: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [npiVerifying, setNpiVerifying] = useState(false);
  const [npiResult, setNpiResult] = useState<any>(null);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      // Assuming Sarah is user ID 1
      const response = await api.get('/api/v1/users/1');
      setUser(response.data as User);
    } catch (err) {
      setError('Failed to load profile data');
      console.error('Profile fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleNPIVerification = async () => {
    if (!user?.professionalProfile?.id) return;
    
    setNpiVerifying(true);
    setNpiResult(null);
    
    try {
      const response = await api.post(`/api/v1/healthcare-professionals/profile/${user.professionalProfile.id}/verify-npi`);
      setNpiResult(response.data);
      
      // Refresh profile data to get updated verification status
      await fetchProfile();
    } catch (err) {
      console.error('NPI verification error:', err);
      setNpiResult({ 
        isValid: false, 
        errors: ['Failed to verify NPI. Please try again.'] 
      });
    } finally {
      setNpiVerifying(false);
    }
  };

  if (loading) {
    return (
      <Container>
        <LoadingSpinner>Loading profile...</LoadingSpinner>
      </Container>
    );
  }

  if (error || !user) {
    return (
      <Container>
        <div>Error: {error || 'User not found'}</div>
      </Container>
    );
  }

  const profile = user.professionalProfile;
  const formatCurrency = (amount: number | string) => {
    const num = typeof amount === 'string' ? parseFloat(amount) : amount;
    return `$${num.toFixed(2)}`;
  };
  const formatDate = (dateString: string) => new Date(dateString).toLocaleDateString();

  return (
    <Container>
      <ProfileHeader>
        <ProfileName>{user.firstName} {user.lastName}</ProfileName>
        <ProfileTitle>{profile.professionalType.replace(/_/g, ' ')}</ProfileTitle>
        <ContactInfo>
          <ContactItem>
            <ContactLabel>Email</ContactLabel>
            <ContactValue>{user.email}</ContactValue>
          </ContactItem>
          <ContactItem>
            <ContactLabel>Phone</ContactLabel>
            <ContactValue>{user.phone}</ContactValue>
          </ContactItem>
          <ContactItem>
            <ContactLabel>License</ContactLabel>
            <ContactValue>{profile.licenseNumber}</ContactValue>
          </ContactItem>
          <ContactItem>
            <ContactLabel>Hourly Rate</ContactLabel>
            <ContactValue>{formatCurrency(profile.hourlyRate)}</ContactValue>
          </ContactItem>
        </ContactInfo>
      </ProfileHeader>

      <ProfileStats>
        <StatCard>
          <StatValue>{profile.yearsExperience}</StatValue>
          <StatLabel>Years Experience</StatLabel>
        </StatCard>
        <StatCard>
          <StatValue>{profile.skills.length}</StatValue>
          <StatLabel>Professional Skills</StatLabel>
        </StatCard>
        <StatCard>
          <StatValue>{profile.certifications.length}</StatValue>
          <StatLabel>Certifications</StatLabel>
        </StatCard>
        <StatCard>
          <StatValue>{profile.isVerified ? '✓' : '⏳'}</StatValue>
          <StatLabel>Verification Status</StatLabel>
        </StatCard>
      </ProfileStats>

      <NPISection>
        <NPIHeader>
          <SectionTitle style={{ margin: 0 }}>NPI Verification</SectionTitle>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <NPIStatus verified={profile.npiVerified || false}>
              {profile.npiVerified ? '✅ NPI Verified' : '⏳ Not Verified'}
            </NPIStatus>
            <VerifyButton 
              onClick={handleNPIVerification}
              disabled={npiVerifying}
            >
              {npiVerifying ? 'Verifying...' : 'Verify via NPI Registry'}
            </VerifyButton>
          </div>
        </NPIHeader>
        
        {profile.npiNumber && (
          <NPIInfo>
            <strong>NPI Number:</strong> {profile.npiNumber}
            {profile.npiVerifiedAt && (
              <div style={{ marginTop: '8px', fontSize: '0.9rem', color: '#666' }}>
                Verified on: {new Date(profile.npiVerifiedAt).toLocaleDateString()}
              </div>
            )}
          </NPIInfo>
        )}
        
        {npiResult && (
          <NPIInfo style={{ marginTop: '16px', background: npiResult.isValid ? '#d4edda' : '#f8d7da' }}>
            <strong>Verification Result:</strong>
            {npiResult.isValid ? (
              <div style={{ marginTop: '8px', color: '#155724' }}>
                ✅ Successfully verified with NPI Registry!
                {npiResult.matchedFields && (
                  <div style={{ marginTop: '4px', fontSize: '0.9rem' }}>
                    Matched: {npiResult.matchedFields.join(', ')}
                  </div>
                )}
              </div>
            ) : (
              <div style={{ marginTop: '8px', color: '#721c24' }}>
                ❌ Verification failed
                {npiResult.errors && (
                  <div style={{ marginTop: '4px', fontSize: '0.9rem' }}>
                    {npiResult.errors.join(', ')}
                  </div>
                )}
              </div>
            )}
          </NPIInfo>
        )}
      </NPISection>

      <Section>
        <SectionTitle>About Me</SectionTitle>
        <Bio>{profile.bio}</Bio>
      </Section>

      <Section>
        <SectionTitle>Professional Skills</SectionTitle>
        <SkillsGrid>
          {profile.skills.map((skill) => (
            <SkillCard key={skill.id}>
              <SkillName>{skill.skill.name}</SkillName>
              <SkillLevel>{skill.proficiencyLevel}</SkillLevel>
              <SkillYears>{skill.yearsUsed} years experience</SkillYears>
            </SkillCard>
          ))}
        </SkillsGrid>
      </Section>

      <Section>
        <SectionTitle>Certifications & Licenses</SectionTitle>
        <CertsGrid>
          {profile.certifications.map((cert) => (
            <CertCard key={cert.id}>
              {cert.isVerified && <VerifiedBadge>✓ Verified</VerifiedBadge>}
              <CertName>{cert.name}</CertName>
              <CertIssuer>{cert.issuedBy}</CertIssuer>
              <CertDates>
                Issued: {formatDate(cert.issuedDate)}
                {cert.expiryDate && ` • Expires: ${formatDate(cert.expiryDate)}`}
              </CertDates>
            </CertCard>
          ))}
        </CertsGrid>
      </Section>
    </Container>
  );
};