// Libs
import type { GraphQLFormattedError } from "graphql";

export const formatError = (formattedError: GraphQLFormattedError, error: unknown) => {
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
