// Libs
import { GraphQLError } from "graphql";

// Models
import { User } from "../../models/user.js";

// Utils
import { isAuthenticatedApollo } from "../../utils/is-authenticated-apollo.js";

export const userResolvers = {
  Query: {
    getUserStatus: async (parent, { status }, ctx) => {
      isAuthenticatedApollo(ctx);
      
      const user = await User.findById(ctx.userId, 'status').lean();
    
      if (!user) {
        throw new GraphQLError('User not found.', { extensions: { statusCode: 404 }});
      }
    
      return { status: user.status };
    }
  },
  Mutation: {
    editUserStatus: async (parent, { status }, ctx) => {
      isAuthenticatedApollo(ctx);

      if (!status?.trim()) {
        throw new GraphQLError('Status cannot be empty', { extensions: { statusCode: 400 }});
      }
    
      await User.findByIdAndUpdate(ctx.userId, { status });
    
      return { message: 'Status has been edited.', status };
    }
  }
};