import { Redirect } from 'expo-router';
import { useSession } from '../store/auth';
export default function Index() {
  const { status, book } = useSession();
  if (status !== 'signed_in') return <Redirect href="/login" />;
  return <Redirect href={book.profile ? '/dashboard' : '/onboarding'} />;
}
