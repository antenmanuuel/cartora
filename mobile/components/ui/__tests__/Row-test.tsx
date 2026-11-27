import { fireEvent, render, screen } from '@testing-library/react-native';
import { Text } from 'react-native';

import { List } from '../List';
import { Row } from '../Row';

describe('<Row />', () => {
  test('renders title, subtitle, and trailing content', async () => {
    await render(<Row title="Trader Joe's" subtitle="Tue, Nov 25 · 5 items" right={<Text>$31.75</Text>} />);

    expect(screen.getByText("Trader Joe's")).toBeOnTheScreen();
    expect(screen.getByText('Tue, Nov 25 · 5 items')).toBeOnTheScreen();
    expect(screen.getByText('$31.75')).toBeOnTheScreen();
  });

  test('is a labelled button when it has onPress', async () => {
    const onPress = jest.fn();
    await render(<Row title="Settings" subtitle="Theme, currency" onPress={onPress} />);

    const button = screen.getByRole('button', { name: 'Settings, Theme, currency' });
    await fireEvent.press(button);

    expect(onPress).toHaveBeenCalledTimes(1);
  });

  test('is not pressable when it has no action', async () => {
    await render(<Row title="Tax" right={<Text>$2.10</Text>} />);

    expect(screen.queryByRole('button')).toBeNull();
  });
});

describe('<List />', () => {
  test('puts one separator between each pair of rows', async () => {
    await render(
      <List>
        <Row title="One" />
        <Row title="Two" />
        <Row title="Three" />
      </List>,
    );

    expect(screen.getAllByTestId('list-separator')).toHaveLength(2);
  });

  test('has no separator for a single row', async () => {
    await render(
      <List>
        <Row title="Only" />
      </List>,
    );

    expect(screen.queryByTestId('list-separator')).toBeNull();
  });
});
