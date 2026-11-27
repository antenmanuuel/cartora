import { fireEvent, render, screen } from '@testing-library/react-native';
import { Text } from 'react-native';

import { Screen } from '../Screen';

const mockBack = jest.fn();
jest.mock('expo-router', () => ({
  ...jest.requireActual('expo-router'),
  useRouter: () => ({ back: mockBack }),
}));

describe('<Screen />', () => {
  beforeEach(() => mockBack.mockClear());

  test('shows a large title and its content on tab screens', async () => {
    await render(
      <Screen title="Receipts">
        <Text>Body</Text>
      </Screen>,
    );

    expect(screen.getByRole('header', { name: 'Receipts' })).toBeOnTheScreen();
    expect(screen.getByText('Body')).toBeOnTheScreen();
    expect(screen.queryByRole('button', { name: 'Back' })).toBeNull();
  });

  test('shows a back button instead of the large title on pushed screens', async () => {
    await render(
      <Screen title="Receipt" back>
        <Text>Body</Text>
      </Screen>,
    );

    expect(screen.queryByRole('header')).toBeNull();
    await fireEvent.press(screen.getByRole('button', { name: 'Back' }));
    expect(mockBack).toHaveBeenCalledTimes(1);
  });
});
