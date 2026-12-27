// Rows of the load tables on the T-Motor product pages (see src/modes/drone/data/sources.js).
// motor id, propeller id, volt, ampere, rpm, torque N m, thrust g. Full throttle.
export const FULL_THROTTLE_ROWS = [
  ['tmotor-mn5008-170', 'tmotor-p17x5.8', 47.03, 11.46, 6294, 0.69, 3449],
  ['tmotor-mn5008-170', 'tmotor-p18x6.1', 46.94, 14.63, 5963, 0.87, 4100],
  ['tmotor-mn5008-340', 'tmotor-p17x5.8', 22.72, 26.39, 6482, 0.69, 3556],
  ['tmotor-mn5008-340', 'tmotor-p18x6.1', 22.51, 33.5, 6049, 0.89, 4215],
  ['tmotor-mn5008-400', 'tmotor-p15x5', 22.81, 23.44, 7502, 0.55, 3027],
  ['tmotor-mn5008-400', 'tmotor-p16x5.4', 22.67, 28.16, 7165, 0.67, 3591],
  ['tmotor-mn5008-400', 'tmotor-p17x5.8', 22.53, 32.83, 6860, 0.78, 3982],
  ['tmotor-mn2806-400', 'tmotor-p12x4', 22.86, 6.3, 6235, 0.15, 958],
  ['tmotor-mn2806-400', 'tmotor-p13x4.4', 23.05, 7.1, 5902, 0.17, 1068],
  ['tmotor-mn2806-650', 'tmotor-p12x4', 15.2, 11.04, 6456, 0.17, 1036],
  ['tmotor-mn2806-650', 'tmotor-p13x4.4', 15.17, 12.28, 6061, 0.18, 1138],
  ['tmotor-mn605-170', 'tmotor-p21x6.3', 47.02, 29.1, 6650, 1.71, 7651],
  ['tmotor-mn605-170', 'tmotor-p22x6.6', 46.97, 34.6, 6469, 2.06, 8626],
  ['tmotor-mn501-240', 'tmotor-p22x6.6', 24.27, 25.21, 4478, 1.02, 4187],
  ['tmotor-mn501-240', 'tmotor-p15x5', 48.52, 23.11, 9532, 0.81, 4660],
  ['tmotor-u8lite-85', 'tmotor-g28x9.2', 48, 16.5, 3200, 1.8, 6352],
];

// Rows where motor and propeller coefficients come from different tables
export const CROSS_ROWS = [0, 1, 6, 9, 10, 13, 14];

// Part throttle: battery volt and ampere, rpm, torque
export const PART_THROTTLE_ROWS = [
  ['tmotor-mn5008-340', 23.38, 5.33, 3835, 0.24],
  ['tmotor-mn5008-340', 23.27, 8.53, 4511, 0.34],
  ['tmotor-mn5008-340', 23.0, 17.16, 5674, 0.53],
  ['tmotor-mn5008-340', 23.33, 6.93, 3677, 0.32],
  ['tmotor-mn5008-340', 22.86, 22.02, 5370, 0.7],
  ['tmotor-mn5008-400', 23.4, 4.95, 4402, 0.19],
  ['tmotor-mn5008-400', 23.3, 7.66, 5151, 0.26],
  ['tmotor-mn5008-400', 23.06, 15.31, 6517, 0.42],
  ['tmotor-mn5008-170', 47.36, 2.1, 3588, 0.21],
  ['tmotor-mn5008-170', 47.31, 3.46, 4279, 0.29],
  ['tmotor-mn5008-170', 47.17, 7.2, 5465, 0.5],
  ['tmotor-mn605-170', 47.71, 10.2, 4386, 0.94],
  ['tmotor-mn605-170', 47.39, 20.2, 5450, 1.44],
  ['tmotor-u8lite-85', 48, 5.1, 2190, 0.9],
  ['tmotor-u8lite-85', 48, 9.5, 2680, 1.28],
];
