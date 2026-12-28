export {
  ArrowDown as ArrowDownIcon,
  ArrowLeft as ArrowLeftIcon,
  ArrowRight as ArrowRightIcon,
  CaretDown as CaretDownIcon,
  Check as CheckIcon,
  ClockCounterClockwise as ReplayIcon,
  MagnifyingGlass as SearchIcon,
  Minus as MinusIcon,
  Plus as PlusIcon,
  ShoppingCart as CartIcon,
  Trash as TrashIcon,
  X as CloseIcon,
} from '@phosphor-icons/react';

/* Brand running bond mark — 3 flat bricks */
export const BrandBrickMark = ({ className = '', size = 28 }) => (
  <svg
    width={size}
    height={Math.round(size * 0.72)}
    viewBox="0 0 36 26"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <rect x="9.5" y="1.5" width="17" height="10" rx="2" fill="#C44B2F" />
    <rect x="1" y="14" width="16" height="10" rx="2" fill="#FFFFFF" />
    <rect x="19" y="14" width="16" height="10" rx="2" fill="#FFFFFF" />
  </svg>
);
