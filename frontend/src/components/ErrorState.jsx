const ErrorState = ({ message, onRetry }) => (
  <div className="error-state" role="alert">
    <h3>Something went wrong</h3>
    <p>{message || 'Please try again.'}</p>
    {onRetry ? (
      <button type="button" className="btn-secondary" onClick={onRetry}>
        Retry
      </button>
    ) : null}
  </div>
);

export default ErrorState;
