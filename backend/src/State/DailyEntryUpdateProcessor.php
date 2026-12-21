<?php

declare(strict_types=1);

namespace App\State;

use App\Entity\DailyEntry;
use App\Service\DailyEntryService;
use ApiPlatform\Metadata\Operation;
use ApiPlatform\State\ProcessorInterface;

class DailyEntryUpdateProcessor implements ProcessorInterface
{
	public function __construct(
		private DailyEntryService $dailyEntryService,
	) {}

	public function process(mixed $data, Operation $operation, array $uriVariables = [], array $context = []): DailyEntry
	{
		/** @var DailyEntry $data */
		return $this->dailyEntryService->update(
			$data,
			$data->getIngredientIds()
		);
	}
}
