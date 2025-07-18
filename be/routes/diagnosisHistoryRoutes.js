const express = require('express');
const {
  createDiagnosisHistory,
  getDiagnosisHistories,
  getDiagnosisHistoryById,
  updateDiagnosisHistory,
  deleteDiagnosisHistory
} = require('../controllers/DiagnosisHistoryController');

const router = express.Router();

router.post('/', createDiagnosisHistory);
router.get('/', getDiagnosisHistories);
router.get('/:id', getDiagnosisHistoryById);
router.patch('/:id', updateDiagnosisHistory);
router.delete('/:id', deleteDiagnosisHistory);

module.exports = router;
