import React from 'react';
import styled from 'styled-components';

const Container = styled.div`
  max-width: 800px;
  margin: 0 auto;
  padding: 32px 24px;
`;

export const ShiftDetails: React.FC = () => {
  return (
    <Container>
      <h1>Shift Details</h1>
      <p>Detailed shift information will be shown here.</p>
    </Container>
  );
};