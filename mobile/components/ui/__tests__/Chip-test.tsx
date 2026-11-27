import { fireEvent, render, screen } from '@testing-library/react-native';

import { Chip } from '../Chip';

describe('<Chip />', () => {
  test('exposes its selected state', async () => {
    await render(<Chip label="This month" selected />);

    expect(screen.getByRole('button', { name: 'This month' })).toBeSelected();
  });

  test('is not selected by default and handles presses', async () => {
    const onPress = jest.fn();
    await render(<Chip label="Last 30 days" onPress={onPress} />);

    const chip = screen.getByRole('button', { name: 'Last 30 days' });
    expect(chip).not.toBeSelected();

    await fireEvent.press(chip);
    expect(onPress).toHaveBeenCalledTimes(1);
  });
});
