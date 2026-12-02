import clsx from 'clsx';

export default function Card({ as: Tag = 'div', className, children, ...props }) {
  return (
    <Tag
      className={clsx(
        'rounded-2xl border border-gray-100 bg-white shadow-sm transition-shadow',
        className
      )}
      {...props}
    >
      {children}
    </Tag>
  );
}

export function CardHeader({ className, children, ...props }) {
  return (
    <div className={clsx('border-b border-gray-100 px-5 py-4', className)} {...props}>
      {children}
    </div>
  );
}

export function CardBody({ className, children, ...props }) {
  return (
    <div className={clsx('px-5 py-4', className)} {...props}>
      {children}
    </div>
  );
}
