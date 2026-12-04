import Badge from './Badge';

export default function StatusBadge({ status }) {
  let variant = 'slate';
  let label = status;

  switch (status) {
    case 'SCHEDULED':
      variant = 'slate';
      break;
    case 'CONFIRMED':
      variant = 'sage';
      break;
    case 'IN_PROGRESS':
      variant = 'copper';
      break;
    case 'COMPLETED':
      variant = 'sage';
      break;
    case 'CANCELLED':
    case 'NO_SHOW':
      variant = 'rose';
      break;
    default:
      variant = 'slate';
  }

  return <Badge variant={variant}>{label?.replace('_', ' ')}</Badge>;
}
