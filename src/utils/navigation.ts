import {
  CommonActions,
  createNavigationContainerRef,
} from '@react-navigation/native';

export const navigationRef = createNavigationContainerRef();

export function navigate(name: string, params?: object) {
  if (navigationRef.isReady()) {
    navigationRef.navigate(name, params);
  } else {
    console.error('Navigation container is not ready');
  }
}
/**
 * Reset the navigation state to the given state.
 * @param {object} newState The new navigation state object to use.
 */
export const resetNavigation = (newState: object) => {
  try {
    navigationRef.dispatch(CommonActions.reset(newState));
  } catch (error) {}
};

export function navigateBack() {
  if (navigationRef.isReady()) {
    navigationRef.goBack();
  }
}

export function goBack() {
  if (navigationRef.isReady()) {
    navigationRef.goBack();
  }
}
