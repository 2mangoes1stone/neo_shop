export const typeDefs = `#graphql
  type Item {
    id: ID!
    name: String!
    quantity: Float!
    unit: String
  }

  type ShoppingList {
    id: ID!
    name: String!
    items: [Item!]!
    createdAt: String!
  }

  type ItemPrice {
    name: String!
    searchedAs: String!
    price: Float
    available: Boolean!
  }

  type StoreResult {
    store: String!
    totalPrice: Float!
    items: [ItemPrice!]!
  }

  type ComparisonResult {
    woolworths: StoreResult!
    coles: StoreResult!
    cheaperStore: String!
    savings: Float!
  }

  input AddItemInput {
    name: String!
    quantity: Float!
    unit: String
  }

  type Query {
    shoppingLists: [ShoppingList!]!
    shoppingList(id: ID!): ShoppingList
  }

  type Mutation {
    createShoppingList(name: String!): ShoppingList!
    addItem(listId: ID!, item: AddItemInput!): ShoppingList!
    removeItem(listId: ID!, itemId: ID!): ShoppingList!
    deleteShoppingList(id: ID!): Boolean!
    comparePrices(listId: ID!): ComparisonResult!
  }
`;
