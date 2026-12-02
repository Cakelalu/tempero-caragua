import { useTranslation } from "react-i18next";

interface FestivalModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export default function AdicionarFestivalModal({
  isOpen,
  onClose,
  onSuccess,
}: FestivalModalProps) {
  const { t } = useTranslation();

  if (!isOpen) return null;

  return (
    <div>
      {/* Conteúdo do modal AdicionarFestival */}
      <button type="button" onClick={onClose}>
        {t("fechar", { defaultValue: "Fechar" })}
      </button>
    </div>
  );
}
