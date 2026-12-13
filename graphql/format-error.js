export const formatError = (formattedError, error) => {
  if (formattedError.extensions?.statusCode) {
    return {
      message: formattedError.message,
      extensions: {
        statusCode: formattedError.extensions.statusCode,
      },
    };
  }

  console.error(error);
  
  return {
    message: 'Internal Server Error',
    extensions: { statusCode: 500 },
  };
};
