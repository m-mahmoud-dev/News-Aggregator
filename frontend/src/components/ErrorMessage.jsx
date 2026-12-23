function ErrorMessage({ message }) {
  return (
    <div className="status" role="alert">
      <p>{message}</p>
      <button className="button" onClick={() => window.location.reload()}>
        Try again
      </button>
    </div>
  );
}

export default ErrorMessage;
