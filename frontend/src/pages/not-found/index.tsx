import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router';

const NotFoundPage = () => {
  const router = useNavigate();

  return (
    <div className="flex flex-col items-center justify-center py-12">
      <h1 className="mb-2 text-2xl font-semibold">404</h1>
      <p className="mb-4 text-muted-foreground">Oops! The page you're looking for doesn't exist.</p>
      <Button onClick={() => router('/')}>Back to Home</Button>
    </div>
  );
};

export default NotFoundPage;
