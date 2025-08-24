import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import styled from 'styled-components';
import { healthcareAPI, Shift } from '../services/api';

const ShiftsContainer = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  padding: 32px 24px;
`;

const Header = styled.div`
  margin-bottom: 32px;
`;

const Title = styled.h1`
  font-size: 32px;
  font-weight: 700;
  color: #1a202c;
  margin-bottom: 8px;
`;

const Subtitle = styled.p`
  font-size: 18px;
  color: #6b7280;
`;

const FilterBar = styled.div`
  background: white;
  padding: 24px;
  border-radius: 12px;
  box-shadow: 0 1px 3px 0 rgba(0, 0, 0, 0.1);
  margin-bottom: 24px;
  display: flex;
  gap: 16px;
  flex-wrap: wrap;
  align-items: center;
`;

const SearchInput = styled.input`
  flex: 1;
  min-width: 300px;
  padding: 12px 16px;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  font-size: 16px;

  &:focus {
    outline: none;
    border-color: #4f46e5;
    box-shadow: 0 0 0 3px rgba(79, 70, 229, 0.1);
  }
`;

const FilterSelect = styled.select`
  padding: 12px 16px;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  font-size: 14px;
  background: white;

  &:focus {
    outline: none;
    border-color: #4f46e5;
  }
`;

const ShiftsGrid = styled.div`
  display: grid;
  gap: 20px;
`;

const ShiftCard = styled(Link)`
  background: white;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  padding: 24px;
  display: block;
  text-decoration: none;
  color: inherit;
  transition: all 0.2s;

  &:hover {
    border-color: #4f46e5;
    box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
    transform: translateY(-1px);
  }
`;

const ShiftHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 16px;
`;

const ShiftInfo = styled.div`
  flex: 1;
`;

const ShiftTitle = styled.h3`
  font-size: 20px;
  font-weight: 600;
  color: #1a202c;
  margin-bottom: 8px;
`;

const FacilityName = styled.div`
  font-size: 16px;
  color: #4f46e5;
  font-weight: 500;
  margin-bottom: 4px;
`;

const Location = styled.div`
  font-size: 14px;
  color: #6b7280;
`;

const RateInfo = styled.div`
  text-align: right;
`;

const HourlyRate = styled.div`
  font-size: 28px;
  font-weight: 700;
  color: #10b981;
`;

const TotalEarnings = styled.div`
  font-size: 14px;
  color: #6b7280;
  margin-top: 4px;
`;

const ShiftDetails = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
  gap: 16px;
  margin-bottom: 16px;
`;

const DetailItem = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  color: #6b7280;
`;

const ProfessionalType = styled.span`
  background: #eff6ff;
  color: #1d4ed8;
  padding: 4px 12px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 600;
  text-transform: uppercase;
`;

const UrgentBadge = styled.span`
  background: #fee2e2;
  color: #dc2626;
  padding: 4px 12px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 4px;
`;

const Description = styled.p`
  color: #6b7280;
  line-height: 1.6;
  margin-bottom: 16px;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
`;

const ShiftFooter = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 16px;
  border-top: 1px solid #f3f4f6;
`;

const ApplyButton = styled.button`
  background: #4f46e5;
  color: white;
  padding: 10px 20px;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 600;
  transition: all 0.2s;

  &:hover {
    background: #4338ca;
    transform: translateY(-1px);
  }
`;

const LoadingState = styled.div`
  text-align: center;
  padding: 40px;
  color: #6b7280;
`;

const EmptyState = styled.div`
  text-align: center;
  padding: 60px 20px;
  color: #6b7280;
`;

export const ShiftsList: React.FC = () => {
  const [shifts, setShifts] = useState<Shift[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('newest');

  useEffect(() => {
    loadShifts();
  }, []);

  const loadShifts = async () => {
    try {
      const response = await healthcareAPI.searchShifts({ limit: 50 });
      setShifts(response.data || []);
    } catch (error) {
      console.error('Failed to load shifts:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredShifts = shifts.filter(shift =>
    shift.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    shift.facility.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    shift.facility.city.toLowerCase().includes(searchTerm.toLowerCase())
  ).sort((a, b) => {
    switch (sortBy) {
      case 'rate_high':
        return (typeof b.hourlyRate === 'string' ? parseFloat(b.hourlyRate) : b.hourlyRate) - (typeof a.hourlyRate === 'string' ? parseFloat(a.hourlyRate) : a.hourlyRate);
      case 'rate_low':
        return (typeof a.hourlyRate === 'string' ? parseFloat(a.hourlyRate) : a.hourlyRate) - (typeof b.hourlyRate === 'string' ? parseFloat(b.hourlyRate) : b.hourlyRate);
      case 'date':
        return new Date(a.startTime).getTime() - new Date(b.startTime).getTime();
      case 'urgent':
        return b.isUrgent ? 1 : -1;
      default:
        return new Date(b.startTime).getTime() - new Date(a.startTime).getTime();
    }
  });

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

  const formatProfessionalType = (type: string) => {
    return type.replace(/_/g, ' ').toLowerCase();
  };

  if (loading) {
    return (
      <ShiftsContainer>
        <LoadingState>Loading available shifts...</LoadingState>
      </ShiftsContainer>
    );
  }

  return (
    <ShiftsContainer>
      <Header>
        <Title>Available Shifts</Title>
        <Subtitle>
          {filteredShifts.length} shifts available • Updated every 5 minutes
        </Subtitle>
      </Header>

      <FilterBar>
        <SearchInput
          type="text"
          placeholder="Search shifts, facilities, or locations..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
        <FilterSelect
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
        >
          <option value="newest">Newest First</option>
          <option value="rate_high">Highest Rate</option>
          <option value="rate_low">Lowest Rate</option>
          <option value="date">Earliest Date</option>
          <option value="urgent">Urgent First</option>
        </FilterSelect>
      </FilterBar>

      <ShiftsGrid>
        {filteredShifts.length > 0 ? (
          filteredShifts.map(shift => (
            <ShiftCard key={shift.id} to={`/shifts/${shift.id}`}>
              <ShiftHeader>
                <ShiftInfo>
                  <ShiftTitle>{shift.title}</ShiftTitle>
                  <FacilityName>{shift.facility.name}</FacilityName>
                  <Location>
                    📍 {shift.facility.city}, {shift.facility.state}
                  </Location>
                </ShiftInfo>
                <RateInfo>
                  <HourlyRate>${typeof shift.hourlyRate === 'string' ? parseFloat(shift.hourlyRate).toFixed(2) : shift.hourlyRate}/hr</HourlyRate>
                  <TotalEarnings>
                    Total: ${((typeof shift.hourlyRate === 'string' ? parseFloat(shift.hourlyRate) : shift.hourlyRate) * (typeof shift.totalHours === 'string' ? parseFloat(shift.totalHours) : shift.totalHours)).toFixed(2)}
                  </TotalEarnings>
                </RateInfo>
              </ShiftHeader>

              <ShiftDetails>
                <DetailItem>
                  <span>📅</span>
                  {formatDate(shift.startTime)}
                </DetailItem>
                <DetailItem>
                  <span>⏰</span>
                  {formatTime(shift.startTime)} - {formatTime(shift.endTime)}
                </DetailItem>
                <DetailItem>
                  <span>🕒</span>
                  {shift.totalHours} hours
                </DetailItem>
                <DetailItem>
                  <ProfessionalType>
                    {formatProfessionalType(shift.professionalType)}
                  </ProfessionalType>
                  {shift.isUrgent && (
                    <UrgentBadge>
                      🔥 URGENT
                    </UrgentBadge>
                  )}
                </DetailItem>
              </ShiftDetails>

              {shift.description && (
                <Description>{shift.description}</Description>
              )}

              <ShiftFooter>
                <div style={{ fontSize: '14px', color: '#6b7280' }}>
                  Status: <strong>{shift.status}</strong>
                </div>
                <ApplyButton onClick={(e) => e.preventDefault()}>
                  Quick Apply
                </ApplyButton>
              </ShiftFooter>
            </ShiftCard>
          ))
        ) : (
          <EmptyState>
            <div style={{ fontSize: '48px', marginBottom: '16px' }}>🔍</div>
            <div style={{ fontSize: '18px', fontWeight: '600', marginBottom: '8px' }}>
              No shifts found
            </div>
            <div>
              Try adjusting your search or check back later for new opportunities
            </div>
          </EmptyState>
        )}
      </ShiftsGrid>
    </ShiftsContainer>
  );
};