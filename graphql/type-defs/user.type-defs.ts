export const userTypeDefs = `#graphql
  type UserStatusResponse {
    status: String
  }

  type EditUserStatusResponse {
    message: String
  }

  type Query {
    getUserStatus: UserStatusResponse
  }

  type Mutation {
    editUserStatus(status: String!): EditUserStatusResponse
  }
`;
