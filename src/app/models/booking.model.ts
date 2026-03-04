export interface BookingRequest {
  vehicleNumber: string;
  vehicleType: string;
  serviceType: number;
  preferredDate: string;
  preferredTime: string;
  paymentMethod: string;
  notes?: string;
  latitude: string;
  longitude: string;
}

export interface BookingResponse {
  id: number;
  vehicleNumber: string;
  vehicleType: string;
  serviceType: string;
  preferredDate: string;
  preferredTime: string;
  paymentMethod: string;
  notes?: string;
  latitude: string;
  longitude: string;
  status: string;
  createdAt: string;
}
