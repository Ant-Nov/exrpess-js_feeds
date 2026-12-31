// Libs
import { GraphQLError } from "graphql";

// Models
import { User } from "../../models/user.ts";

// Utils
import { isAuthenticatedApollo } from "../../utils/is-authenticated-apollo.ts";

// Types
import type { MutationResolvers, QueryResolvers } from "../types.generated.ts";

export const userResolvers: { Query: QueryResolvers; Mutation: MutationResolvers; } = {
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