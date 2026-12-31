export const authTypeDefs = `#graphql
  type LoginResponse {
    message: String
    userId: ID
    token: String
  }

  type SignupResponse {
    message: String
  }

  type Mutation {
    login(email: String, password: String): LoginResponse
    signup(name: String, email: String, password: String): SignupResponse
  }
`;
