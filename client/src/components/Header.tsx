import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import styled from 'styled-components';
import { useAuth } from '../contexts/AuthContext';

const HeaderContainer = styled.header`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  height: 70px;
  background: white;
  border-bottom: 1px solid #e5e7eb;
  display: flex;
  align-items: center;
  padding: 0 24px;
  z-index: 1000;
  box-shadow: 0 1px 3px 0 rgba(0, 0, 0, 0.1);
`;

const Logo = styled(Link)`
  display: flex;
  align-items: center;
  font-size: 20px;
  font-weight: 700;
  color: #4f46e5;
  margin-right: auto;

  &:hover {
    text-decoration: none;
  }
`;

const LogoIcon = styled.span`
  margin-right: 8px;
  font-size: 24px;
`;

const Nav = styled.nav`
  display: flex;
  align-items: center;
  gap: 32px;
`;

const NavLink = styled(Link)<{ $active: boolean }>`
  padding: 8px 16px;
  border-radius: 8px;
  font-weight: 500;
  color: ${props => props.$active ? '#4f46e5' : '#6b7280'};
  background: ${props => props.$active ? '#eff6ff' : 'transparent'};
  transition: all 0.2s;

  &:hover {
    color: #4f46e5;
    background: #f8fafc;
  }
`;

const UserMenu = styled.div`
  display: flex;
  align-items: center;
  gap: 16px;
  margin-left: 32px;
  padding-left: 32px;
  border-left: 1px solid #e5e7eb;
`;

const UserInfo = styled.div`
  text-align: right;
`;

const UserName = styled.div`
  font-weight: 600;
  color: #1a202c;
  font-size: 14px;
`;

const UserRole = styled.div`
  font-size: 12px;
  color: #6b7280;
`;

const LogoutButton = styled.button`
  padding: 8px 16px;
  background: #f3f4f6;
  color: #374151;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 500;
  transition: all 0.2s;

  &:hover {
    background: #e5e7eb;
  }
`;

export const Header: React.FC = () => {
  const { user, logout } = useAuth();
  const location = useLocation();

  const handleLogout = async () => {
    await logout();
  };

  const isActive = (path: string) => {
    if (path === '/' && location.pathname === '/') return true;
    return path !== '/' && location.pathname.startsWith(path);
  };

  return (
    <HeaderContainer>
      <Logo to="/">
        <LogoIcon>🏥</LogoIcon>
        HealthcareConnect
      </Logo>

      <Nav>
        <NavLink to="/" $active={isActive('/')}>
          Dashboard
        </NavLink>
        <NavLink to="/shifts" $active={isActive('/shifts')}>
          Available Shifts
        </NavLink>
        <NavLink to="/profile" $active={isActive('/profile')}>
          My Profile
        </NavLink>
      </Nav>

      <UserMenu>
        <UserInfo>
          <UserName>
            {user?.firstName} {user?.lastName}
          </UserName>
          <UserRole>
            {user?.role?.replace('_', ' ').toLowerCase()}
          </UserRole>
        </UserInfo>
        <LogoutButton onClick={handleLogout}>
          Sign Out
        </LogoutButton>
      </UserMenu>
    </HeaderContainer>
  );
};