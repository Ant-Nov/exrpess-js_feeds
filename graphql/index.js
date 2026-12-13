// Libs
import { mergeResolvers, mergeTypeDefs } from '@graphql-tools/merge';

// Type defs
import { baseTypeDefs } from './base.type-defs.js';
import { authTypeDefs } from './type-defs/auth.type-defs.js';
import { postTypeDefs } from './type-defs/post.type-defs.js';
import { userTypeDefs } from './type-defs/user.type-defs.js';

// Resolvers
import { authResolvers } from './resolvers/auth.resolvers.js';
import { postResolvers } from './resolvers/post.resolvers.js';
import { userResolvers } from './resolvers/user.resolvers.js';

export const typeDefs = mergeTypeDefs([baseTypeDefs, authTypeDefs, postTypeDefs, userTypeDefs]);
export const resolvers = mergeResolvers([authResolvers, postResolvers, userResolvers]);