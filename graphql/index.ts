// Libs
import { mergeResolvers, mergeTypeDefs } from '@graphql-tools/merge';

// Type defs
import { baseTypeDefs } from './base.type-defs.ts';
import { authTypeDefs } from './type-defs/auth.type-defs.ts';
import { postTypeDefs } from './type-defs/post.type-defs.ts';
import { userTypeDefs } from './type-defs/user.type-defs.ts';

// Resolvers
import { authResolvers } from './resolvers/auth.resolvers.ts';
import { postResolvers } from './resolvers/post.resolvers.ts';
import { userResolvers } from './resolvers/user.resolvers.ts';

export const typeDefs = mergeTypeDefs([baseTypeDefs, authTypeDefs, postTypeDefs, userTypeDefs]);
export const resolvers = mergeResolvers([authResolvers, postResolvers, userResolvers]);