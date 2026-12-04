import { useState } from 'react';
import { useForm } from 'react-hook-form'; // Note: using react-hook-form in project but for simplicity importing useForm
import { useForm as useRHForm } from 'react-hook-form';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import FormField from '../../components/ui/FormField';

import ThemeToggle from '../../components/ui/ThemeToggle';

export default function LoginPage() {
  const { register, handleSubmit, formState: { errors } } = useRHForm();
  const { login } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const onSubmit = async (data) => {
    setLoading(true);
    setError('');
    try {
      const user = await login(data.username, data.password);
      const isRole = (role) => user?.roles?.some(r => r.name === role);
      if (isRole('ROLE_ADMIN')) navigate('/admin');
      else if (isRole('ROLE_DOCTOR')) navigate('/doctor');
      else navigate('/patient');
    } catch (err) {
      setError('Invalid username or password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-paper flex flex-col items-center justify-center p-4 relative">
      <div className="absolute top-6 right-6">
        <ThemeToggle />
      </div>
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-display font-bold text-ink mb-2">AI Hospital Management System</h1>
          <p className="text-slate text-sm">Clinical & Patient Healthcare Portal</p>
        </div>
        
        <Card>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {error && (
              <div className="p-3 rounded bg-rose bg-opacity-10 border border-rose border-opacity-20 text-rose text-sm">
                {error}
              </div>
            )}
            
            <FormField
              label="Username"
              {...register('username', { required: 'Username is required' })}
              error={errors.username?.message}
            />
            
            <FormField
              label="Password"
              type="password"
              {...register('password', { required: 'Password is required' })}
              error={errors.password?.message}
            />
            
            <Button type="submit" className="w-full mt-6" isLoading={loading}>
              Sign In
            </Button>
          </form>
          
          <div className="mt-6 text-center text-sm text-slate">
            Don't have an account? <Link to="/register" className="text-sage hover:underline">Register here</Link>
          </div>
        </Card>
      </div>
    </div>
  );
}
