// Gives every serial device a UART of the flight controller.

// Roles that a device may take over. A Bluetooth UART is never free.
const ROLE_FOR_NEED = {
  receiver: 'receiver',
  gps: 'gps',
  digitalVideo: 'digitalVideo',
  escTelemetry: 'escTelemetry',
};
const LOCKED_ROLES = ['bluetooth'];

function fits(uart, need) {
  if (LOCKED_ROLES.includes(uart.role)) {
    return false;
  }
  if (need.tx && !uart.tx) {
    return false;
  }
  if (need.rx && !uart.rx) {
    return false;
  }
  return true;
}

// Lower is better.
function cost(uart, need) {
  let points = 0;
  const wantedRole = ROLE_FOR_NEED[need.id];
  if (uart.role && uart.role === wantedRole) {
    points -= 10;
  } else if (uart.role) {
    points += 6;
  }
  if (!need.tx && uart.tx) {
    points += 2;
  }
  if (!need.rx && uart.rx) {
    points += 2;
  }
  return points;
}

/**
 * needs: [{ id, tx, rx, optional }]
 * Returns { assignments: { needId: uart }, missing: [needId] }.
 */
export function assignPorts(uarts, needs) {
  const skipCost = 1000;
  const optionalSkipCost = 30;
  let best = { total: Infinity, chosen: [] };

  function search(index, used, total, chosen) {
    if (total >= best.total) {
      return;
    }
    if (index === needs.length) {
      best = { total, chosen: [...chosen] };
      return;
    }
    const need = needs[index];
    for (const uart of uarts) {
      if (used.has(uart.id) || !fits(uart, need)) {
        continue;
      }
      used.add(uart.id);
      chosen.push(uart);
      // The offset keeps every step positive so that pruning stays correct.
      search(index + 1, used, total + cost(uart, need) + 10, chosen);
      chosen.pop();
      used.delete(uart.id);
    }
    chosen.push(null);
    search(index + 1, used, total + (need.optional ? optionalSkipCost : skipCost), chosen);
    chosen.pop();
  }

  search(0, new Set(), 0, []);
  const assignments = {};
  const missing = [];
  needs.forEach((need, index) => {
    const uart = best.chosen[index];
    if (uart) {
      assignments[need.id] = uart;
    } else {
      missing.push(need.id);
    }
  });
  return { assignments, missing };
}
