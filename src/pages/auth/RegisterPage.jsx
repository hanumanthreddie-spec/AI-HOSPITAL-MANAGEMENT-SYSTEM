import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import FormField from '../../components/ui/FormField';

import ThemeToggle from '../../components/ui/ThemeToggle';

export default function RegisterPage() {
  const { register, handleSubmit, formState: { errors }, watch } = useForm();
  const { register: registerUser } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const password = watch('password');

  const onSubmit = async (data) => {
    setLoading(true);
    setError('');
    try {
      // Omit confirm_password from API call
      const { confirm_password, ...payload } = data;
      payload.role = 'ROLE_PATIENT'; // default
      await registerUser(payload);
      navigate('/patient');
    } catch (err) {
      setError(err.response?.data?.message || err.response?.data?.detail || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-paper flex flex-col items-center justify-center p-4 py-12 relative">
      <div className="absolute top-6 right-6">
        <ThemeToggle />
      </div>
      <div className="w-full max-w-lg">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-display font-bold text-ink mb-2">Create Account</h1>
          <p className="text-slate">Join AI Hospital Management System as a Patient</p>
        </div>
        
        <Card>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {error && (
              <div className="p-3 rounded bg-rose bg-opacity-10 border border-rose border-opacity-20 text-rose text-sm">
                {error}
              </div>
            )}
            
            <div className="grid grid-cols-2 gap-4">
              <FormField
                label="First Name"
                {...register('first_name', { required: 'Required' })}
                error={errors.first_name?.message}
              />
              <FormField
                label="Last Name"
                {...register('last_name', { required: 'Required' })}
                error={errors.last_name?.message}
              />
            </div>

            <FormField
              label="Username"
              {...register('username', { required: 'Required' })}
              error={errors.username?.message}
            />

            <FormField
              label="Email"
              type="email"
              {...register('email', { required: 'Required' })}
              error={errors.email?.message}
            />

            <FormField
              label="Phone"
              {...register('phone')}
              error={errors.phone?.message}
            />

            <div className="grid grid-cols-2 gap-4">
              <FormField
                label="Password"
                type="password"
                {...register('password', { required: 'Required', minLength: { value: 6, message: 'Min 6 chars' } })}
                error={errors.password?.message}
              />
              <FormField
                label="Confirm Password"
                type="password"
                {...register('confirm_password', { 
                  required: 'Required',
                  validate: value => value === password || "Passwords don't match"
                })}
                error={errors.confirm_password?.message}
              />
            </div>
            
            <Button type="submit" className="w-full mt-6" isLoading={loading}>
              Register
            </Button>
          </form>
          
          <div className="mt-6 text-center text-sm text-slate">
            Already have an account? <Link to="/login" className="text-sage hover:underline">Sign In</Link>
          </div>
        </Card>
      </div>
    </div>
  );
}
