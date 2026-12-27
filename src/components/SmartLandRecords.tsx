import React from 'react';
import { UserSession } from '../auth/types';
import LandRecordsHub from './LandRecordsHub';

interface SmartLandRecordsProps {
  onNavigateTab: (tab: any) => void;
  onSelectParcel?: (parcelId: string) => void;
  currentUser?: UserSession | null;
}

export const SmartLandRecords: React.FC<SmartLandRecordsProps> = ({
  onNavigateTab,
  onSelectParcel,
  currentUser = null,
}) => {
  return <LandRecordsHub />;
};

export default SmartLandRecords;
