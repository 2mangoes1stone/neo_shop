import { gql } from '@apollo/client';

export const GET_SHOPPING_LISTS = gql`
  query GetShoppingLists {
    shoppingLists {
      id
      name
      createdAt
      items {
        id
        name
        quantity
        unit
      }
    }
  }
`;

export const GET_SHOPPING_LIST = gql`
  query GetShoppingList($id: ID!) {
    shoppingList(id: $id) {
      id
      name
      createdAt
      items {
        id
        name
        quantity
        unit
      }
    }
  }
`;
