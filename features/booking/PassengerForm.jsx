import { DatePicker, Input } from '../../components/ui';

export const EMPTY_PASSENGER = {
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  dateOfBirth: '',
};

export function validatePassenger(passenger) {
  const errors = {};
  if (!passenger.firstName?.trim()) errors.firstName = 'Required';
  if (!passenger.lastName?.trim()) errors.lastName = 'Required';
  if (!passenger.email?.trim()) {
    errors.email = 'Required';
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(passenger.email.trim())) {
    errors.email = 'Enter a valid email address';
  }
  if (passenger.phone && passenger.phone.replace(/[^0-9]/g, '').length < 7) {
    errors.phone = 'Enter a valid phone number';
  }
  return errors;
}

export default function PassengerForm({ passenger, onChange, errors = {}, disabled = false }) {
  const set = (field) => (event) => onChange({ ...passenger, [field]: event.target.value });

  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
      <h2 className="text-sm font-bold text-gray-900">Lead traveller</h2>
      <p className="mt-1 text-xs text-gray-500">
        Enter the name exactly as it appears on the traveller&apos;s ID.
      </p>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <Input
          label="First name"
          value={passenger.firstName}
          onChange={set('firstName')}
          error={errors.firstName}
          required
          disabled={disabled}
        />
        <Input
          label="Last name"
          value={passenger.lastName}
          onChange={set('lastName')}
          error={errors.lastName}
          required
          disabled={disabled}
        />
        <Input
          label="Email"
          type="email"
          value={passenger.email}
          onChange={set('email')}
          error={errors.email}
          required
          disabled={disabled}
          autoComplete="email"
        />
        <Input
          label="Phone"
          type="tel"
          value={passenger.phone}
          onChange={set('phone')}
          error={errors.phone}
          hint="For urgent flight updates"
          disabled={disabled}
          autoComplete="tel"
        />
        <DatePicker
          label="Date of birth"
          value={passenger.dateOfBirth}
          onChange={set('dateOfBirth')}
          max={new Date().toISOString().slice(0, 10)}
          disabled={disabled}
        />
      </div>
    </div>
  );
}
