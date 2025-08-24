import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import styled from 'styled-components';
import { healthcareAPI, Shift, HealthcareProfessional } from '../services/api';
import { useAuth } from '../contexts/AuthContext';

const DashboardContainer = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  padding: 32px 24px;
`;

const WelcomeSection = styled.div`
  background: linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%);
  color: white;
  padding: 32px;
  border-radius: 16px;
  margin-bottom: 32px;
`;

const WelcomeTitle = styled.h1`
  font-size: 32px;
  font-weight: 700;
  margin-bottom: 8px;
`;

const WelcomeSubtitle = styled.p`
  font-size: 18px;
  opacity: 0.9;
`;

const StatsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 24px;
  margin-bottom: 32px;
`;

const StatCard = styled.div`
  background: white;
  padding: 24px;
  border-radius: 12px;
  box-shadow: 0 1px 3px 0 rgba(0, 0, 0, 0.1);
  border: 1px solid #e5e7eb;
`;

const StatValue = styled.div`
  font-size: 32px;
  font-weight: 700;
  color: #1a202c;
  margin-bottom: 4px;
`;

const StatLabel = styled.div`
  font-size: 14px;
  color: #6b7280;
  font-weight: 500;
`;

const StatTrend = styled.div<{ positive: boolean }>`
  font-size: 12px;
  color: ${props => props.positive ? '#10b981' : '#ef4444'};
  margin-top: 8px;
`;

const SectionGrid = styled.div`
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 32px;

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
  }
`;

const Section = styled.div`
  background: white;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 1px 3px 0 rgba(0, 0, 0, 0.1);
  border: 1px solid #e5e7eb;
`;

const SectionHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
`;

const SectionTitle = styled.h2`
  font-size: 20px;
  font-weight: 600;
  color: #1a202c;
`;

const ViewAllLink = styled(Link)`
  color: #4f46e5;
  font-size: 14px;
  font-weight: 500;

  &:hover {
    text-decoration: underline;
  }
`;

const ShiftCard = styled.div`
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  padding: 16px;
  margin-bottom: 12px;
  transition: all 0.2s;

  &:hover {
    border-color: #4f46e5;
    box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
  }
`;

const ShiftHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 8px;
`;

const ShiftTitle = styled.h3`
  font-size: 16px;
  font-weight: 600;
  color: #1a202c;
  margin-bottom: 4px;
`;

const ShiftFacility = styled.div`
  font-size: 14px;
  color: #6b7280;
`;

const ShiftRate = styled.div`
  font-size: 18px;
  font-weight: 700;
  color: #10b981;
`;

const ShiftDetails = styled.div`
  display: flex;
  gap: 16px;
  font-size: 14px;
  color: #6b7280;
  margin-top: 8px;
`;

const UrgentBadge = styled.span`
  background: #ef4444;
  color: white;
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 600;
  margin-left: 8px;
`;

const ProfileStatusCard = styled.div<{ verified: boolean }>`
  background: ${props => props.verified ? '#dcfce7' : '#fef3c7'};
  border: 1px solid ${props => props.verified ? '#10b981' : '#f59e0b'};
  padding: 16px;
  border-radius: 8px;
  margin-bottom: 16px;
`;

const ProfileStatusTitle = styled.h3`
  font-size: 16px;
  font-weight: 600;
  margin-bottom: 8px;
`;

const ProfileStatusText = styled.p`
  font-size: 14px;
  margin-bottom: 12px;
`;

const ActionButton = styled(Link)`
  display: inline-block;
  background: #4f46e5;
  color: white;
  padding: 8px 16px;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 500;
  text-decoration: none;

  &:hover {
    background: #4338ca;
  }
`;

const EmptyState = styled.div`
  text-align: center;
  padding: 40px 20px;
  color: #6b7280;
`;

export const Dashboard: React.FC = () => {
  const { user } = useAuth();
  const [shifts, setShifts] = useState<Shift[]>([]);
  const [profile, setProfile] = useState<HealthcareProfessional | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadDashboardData = async () => {
    try {
      // Load shifts (public endpoint)
      const shiftsResponse = await healthcareAPI.searchShifts({ limit: 5 });
      setShifts(shiftsResponse.data || []);
      
      // Load profile if user is authenticated
      if (user) {
        try {
          const profileResponse = await healthcareAPI.getMyProfile();
          setProfile(profileResponse);
        } catch (profileError) {
          console.log('Could not load profile:', profileError);
        }
      }
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
    } finally {
      setLoading(false);
    }
    };
    
    loadDashboardData();
  }, [user]);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      weekday: 'short', 
      month: 'short', 
      day: 'numeric' 
    });
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('en-US', { 
      hour: 'numeric', 
      minute: '2-digit',
      hour12: true 
    });
  };

  if (loading) {
    return (
      <DashboardContainer>
        <div>Loading your dashboard...</div>
      </DashboardContainer>
    );
  }

  return (
    <DashboardContainer>
      <WelcomeSection>
        <WelcomeTitle>
          Welcome back, {user?.firstName}! 👋
        </WelcomeTitle>
        <WelcomeSubtitle>
          Ready to find your next healthcare opportunity?
        </WelcomeSubtitle>
      </WelcomeSection>

      <StatsGrid>
        <StatCard>
          <StatValue>{shifts.length}</StatValue>
          <StatLabel>Available Shifts</StatLabel>
          <StatTrend positive={true}>+12% from last week</StatTrend>
        </StatCard>
        
        <StatCard>
          <StatValue>$42</StatValue>
          <StatLabel>Average Hourly Rate</StatLabel>
          <StatTrend positive={true}>+5% from last month</StatTrend>
        </StatCard>
        
        <StatCard>
          <StatValue>{profile ? (profile.averageRating || 0).toFixed(1) : '0.0'}</StatValue>
          <StatLabel>Your Rating</StatLabel>
          <StatTrend positive={true}>⭐ Excellent</StatTrend>
        </StatCard>
        
        <StatCard>
          <StatValue>8</StatValue>
          <StatLabel>Completed Shifts</StatLabel>
          <StatTrend positive={true}>+3 this month</StatTrend>
        </StatCard>
      </StatsGrid>

      <SectionGrid>
        <Section>
          <SectionHeader>
            <SectionTitle>🔥 Hot Shifts Near You</SectionTitle>
            <ViewAllLink to="/shifts">View All</ViewAllLink>
          </SectionHeader>
          
          {shifts.length > 0 ? (
            shifts.map(shift => (
              <ShiftCard key={shift.id}>
                <ShiftHeader>
                  <div>
                    <ShiftTitle>
                      {shift.title}
                      {shift.isUrgent && <UrgentBadge>URGENT</UrgentBadge>}
                    </ShiftTitle>
                    <ShiftFacility>
                      {shift.facility.name} • {shift.facility.city}, {shift.facility.state}
                    </ShiftFacility>
                  </div>
                  <ShiftRate>${shift.hourlyRate}/hr</ShiftRate>
                </ShiftHeader>
                <ShiftDetails>
                  <span>📅 {formatDate(shift.startTime)}</span>
                  <span>⏰ {formatTime(shift.startTime)} - {formatTime(shift.endTime)}</span>
                  <span>🕒 {shift.totalHours}h</span>
                </ShiftDetails>
              </ShiftCard>
            ))
          ) : (
            <EmptyState>
              <div>No shifts available at the moment</div>
            </EmptyState>
          )}
        </Section>

        <Section>
          <SectionTitle>👤 Profile Status</SectionTitle>
          
          {profile ? (
            <ProfileStatusCard verified={profile.isVerified}>
              <ProfileStatusTitle>
                {profile.isVerified ? '✅ Verified Professional' : '⏳ Verification Pending'}
              </ProfileStatusTitle>
              <ProfileStatusText>
                {profile.isVerified 
                  ? 'Your profile is verified and ready to apply for shifts!'
                  : 'Complete your profile verification to unlock more opportunities.'
                }
              </ProfileStatusText>
              <ActionButton to="/profile">
                {profile.isVerified ? 'View Profile' : 'Complete Profile'}
              </ActionButton>
            </ProfileStatusCard>
          ) : (
            <ProfileStatusCard verified={false}>
              <ProfileStatusTitle>🔧 Complete Your Profile</ProfileStatusTitle>
              <ProfileStatusText>
                Create your healthcare professional profile to start finding shifts.
              </ProfileStatusText>
              <ActionButton to="/profile">Create Profile</ActionButton>
            </ProfileStatusCard>
          )}

          <div style={{ marginTop: '24px' }}>
            <SectionTitle style={{ marginBottom: '16px' }}>📊 Quick Stats</SectionTitle>
            <div style={{ fontSize: '14px', color: '#6b7280', lineHeight: '1.6' }}>
              • {shifts.filter(s => s.isUrgent).length} urgent shifts available<br/>
              • Average response time: 2 hours<br/>
              • 95% facility rating<br/>
              • $1M+ paid to professionals
            </div>
          </div>
        </Section>
      </SectionGrid>
    </DashboardContainer>
  );
};