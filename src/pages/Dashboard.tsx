import React from 'react';
import { useAuth } from '@/context/AuthContext';
import BentoAnalytics from '@/components/admin/BentoAnalytics';
import OrderDispatch from '@/components/restaurant/OrderDispatch';
import DeliveryMap from '@/components/rider/DeliveryMap';
import FoodBrowse from '@/components/customer/FoodBrowse';

const Dashboard: React.FC = () => {
  const { user } = useAuth();

  switch (user?.role) {
    case 'admin':
      return <BentoAnalytics />;
    case 'restaurant_owner':
      return <OrderDispatch />;
    case 'rider':
      return <DeliveryMap />;
    case 'customer':
      return <FoodBrowse />;
    default:
      return (
        <div className="flex items-center justify-center h-64">
          <p className="text-white/40">Unknown role. Please contact support.</p>
        </div>
      );
  }
};

export default Dashboard;
