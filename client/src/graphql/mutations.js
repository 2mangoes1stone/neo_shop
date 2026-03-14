import { gql } from '@apollo/client';

export const CREATE_SHOPPING_LIST = gql`
  mutation CreateShoppingList($name: String!) {
    createShoppingList(name: $name) {
      id
      name
      items {
        id
        name
        quantity
        unit
      }
    }
  }
`;

export const ADD_ITEM = gql`
  mutation AddItem($listId: ID!, $item: AddItemInput!) {
    addItem(listId: $listId, item: $item) {
      id
      items {
        id
        name
        quantity
        unit
      }
    }
  }
`;

export const REMOVE_ITEM = gql`
  mutation RemoveItem($listId: ID!, $itemId: ID!) {
    removeItem(listId: $listId, itemId: $itemId) {
      id
      items {
        id
        name
        quantity
        unit
      }
    }
  }
`;

export const DELETE_SHOPPING_LIST = gql`
  mutation DeleteShoppingList($id: ID!) {
    deleteShoppingList(id: $id)
  }
`;

export const COMPARE_PRICES = gql`
  mutation ComparePrices($listId: ID!) {
    comparePrices(listId: $listId) {
      cheaperStore
      savings
      woolworths {
        store
        totalPrice
        items {
          name
          price
          available
        }
      }
      coles {
        store
        totalPrice
        items {
          name
          price
          available
        }
      }
    }
  }
`;
