export const postTypeDefs = `#graphql
  type PostManipulationResponse {
    message: String
  }

  type Creator {
    _id: ID
    name: String
  }

  type Post {
    _id: ID
    title: String
    imageUrl: String
    content: String
    creator: Creator
    createdAt: String
    updatedAt: String
  }

  type GetPostsResponse {
    posts: [Post]
    totalItems: Int
  }

  input PostInput {
    title: String!
    content: String!
    imageUrl: String
  }

  type Query {
    getPosts(page: Int): GetPostsResponse
    getPost(id: ID): Post
  }

  type Mutation {
    createPost(input: PostInput!): PostManipulationResponse
    editPost(id: ID!, input: PostInput!): PostManipulationResponse
    deletePost(id: ID!): PostManipulationResponse
  }
`;
